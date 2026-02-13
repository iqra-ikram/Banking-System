from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker, declarative_base
import os
from urllib.parse import urlparse, parse_qs, urlencode, urlunparse
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    print("WARNING: DATABASE_URL not found in environment variables. Please set it in .env file.")
    DATABASE_URL = "sqlite+aiosqlite:///./test.db"

# Robustly fix the connection string for asyncpg
if DATABASE_URL and DATABASE_URL.startswith("postgresql"):
    try:
        parsed = urlparse(DATABASE_URL)
        query = parse_qs(parsed.query)
        
        # 1. Replace scheme
        new_scheme = parsed.scheme.replace("postgresql", "postgresql+asyncpg") if parsed.scheme == "postgresql" else parsed.scheme
        
        # 2. Fix sslmode -> ssl
        if "sslmode" in query:
            # asyncpg uses 'ssl' parameter, not 'sslmode'
            # We take the value (e.g., ['require']) and assign it to 'ssl'
            query["ssl"] = query.pop("sslmode")
        
        # 3. Remove channel_binding (causes issues with some asyncpg/server combos)
        if "channel_binding" in query:
            del query["channel_binding"]
            
        new_query = urlencode(query, doseq=True)
        parsed = parsed._replace(scheme=new_scheme, query=new_query)
        DATABASE_URL = urlunparse(parsed)
    except Exception as e:
        print(f"Error parsing DATABASE_URL: {e}. Using original URL.")

engine = create_async_engine(DATABASE_URL, echo=True)

AsyncSessionLocal = sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
