from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Dict, List, Optional
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from sqlalchemy import or_
from collections import defaultdict
import random

from database import engine, Base, get_db
from models import User, Transaction as TransactionModel, Card as CardModel
from auth import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_user,
    Token
)

app = FastAPI(title="Banking API", version="1.0.0")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== Data Models ====================

class AuthRequest(BaseModel):
    name: str = Field(..., description="User's name")
    pin_number: str = Field(..., description="4-digit PIN number", min_length=4, max_length=4)

class AuthResponse(BaseModel):
    name: str
    bank_balance: float
    message: str
    access_token: Optional[str] = None
    token_type: Optional[str] = "bearer"

class RegisterRequest(BaseModel):
    name: str = Field(..., description="User's name")
    pin_number: str = Field(..., description="4-digit PIN number", min_length=4, max_length=4)
    initial_deposit: float = Field(0, description="Initial deposit amount", ge=0)

class TransferRequest(BaseModel):
    sender_name: str = Field(..., description="Sender's name")
    sender_pin: str = Field(..., description="Sender's 4-digit PIN", min_length=4, max_length=4)
    recipient_name: str = Field(..., description="Recipient's name")
    amount: float = Field(..., description="Amount to transfer", gt=0)

class TransferResponse(BaseModel):
    message: str
    sender_name: str
    sender_new_balance: float
    recipient_name: str
    recipient_new_balance: float
    amount_transferred: float

class Transaction(BaseModel):
    id: str
    type: str  # "incoming" or "outgoing"
    amount: float
    other_party: str
    timestamp: str

class TransactionHistoryResponse(BaseModel):
    transactions: List[Transaction]

class DailyStats(BaseModel):
    date: str
    income: float
    expense: float

class TransactionStatsResponse(BaseModel):
    stats: List[DailyStats]

class CardResponse(BaseModel):
    id: int
    card_number: str
    card_holder: str
    expiry_date: str
    cvv: str
    card_type: str
    is_frozen: bool

class CardListResponse(BaseModel):
    cards: List[CardResponse]

# ==================== Helper Functions ====================

def generate_card_details():
    """Generates random card details"""
    # 16 digit card number starting with 4 (Visa) or 5 (Mastercard)
    card_type = random.choice(["Visa", "Mastercard"])
    prefix = "4" if card_type == "Visa" else "5"
    number = prefix + "".join([str(random.randint(0, 9)) for _ in range(15)])
    
    # Expiry date (MM/YY) - 3 to 5 years from now
    year = datetime.now().year + random.randint(3, 5)
    month = random.randint(1, 12)
    expiry = f"{month:02d}/{str(year)[-2:]}"
    
    # CVV (3 digits)
    cvv = "".join([str(random.randint(0, 9)) for _ in range(3)])
    
    return number, expiry, cvv, card_type

# ==================== Database Initialization ====================

@app.on_event("startup")
async def startup():
    # Create tables if they don't exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

# ==================== API Endpoints ====================


@app.get("/")
def root():
    """Root endpoint with API information"""
    return {
        "message": "Banking API",
        "version": "1.2.0",
        "endpoints": {
            "authenticate": "POST /authenticate",
            "register": "POST /register",
            "bank_transfer": "POST /bank-transfer",
            "transactions": "GET /transactions/{username}",
            "cards": "GET /cards",
            "issue_card": "POST /cards",
            "docs": "GET /docs"
        }
    }

@app.post("/register", response_model=AuthResponse)
async def register(request: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """
    Register a new user
    """
    # Check if user exists
    result = await db.execute(select(User).where(User.name == request.name))
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Hash PIN
    hashed_pin = get_password_hash(request.pin_number)
    
    # Create user
    new_user = User(
        name=request.name,
        hashed_pin=hashed_pin,
        balance=request.initial_deposit
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    # Record initial transaction if needed (system deposit)
    if request.initial_deposit > 0:
        transaction = TransactionModel(
            sender_id=None,
            recipient_id=new_user.id,
            amount=request.initial_deposit,
            type="deposit",
            timestamp=datetime.utcnow()
        )
        db.add(transaction)
        await db.commit()
    
    # Create token for immediate login
    access_token = create_access_token(data={"sub": new_user.name})
    
    return AuthResponse(
        name=new_user.name,
        bank_balance=new_user.balance,
        message=f"Account created successfully. Welcome, {new_user.name}!",
        access_token=access_token,
        token_type="bearer"
    )

@app.post("/authenticate", response_model=AuthResponse)
async def authenticate(auth_request: AuthRequest, db: AsyncSession = Depends(get_db)):
    """
    Authenticate user and return account details with token
    """
    # Verify credentials
    result = await db.execute(select(User).where(User.name == auth_request.name))
    user = result.scalars().first()
    
    if not user or not verify_password(auth_request.pin_number, user.hashed_pin):
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials. Please check your name and PIN."
        )
    
    # Create token
    access_token = create_access_token(data={"sub": user.name})
    
    return AuthResponse(
        name=user.name,
        bank_balance=user.balance,
        message=f"Authentication successful. Welcome, {user.name}!",
        access_token=access_token,
        token_type="bearer"
    )

@app.post("/bank-transfer", response_model=TransferResponse)
async def bank_transfer(
    transfer_request: TransferRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Transfer money from sender to recipient
    """
    # Verify sender matches token
    if transfer_request.sender_name != current_user.name:
        raise HTTPException(status_code=403, detail="Sender name does not match authenticated user")

    # Verify PIN (Extra security step)
    if not verify_password(transfer_request.sender_pin, current_user.hashed_pin):
        raise HTTPException(status_code=401, detail="Invalid PIN for transfer authorization")

    # Check recipient
    if transfer_request.recipient_name == current_user.name:
        raise HTTPException(status_code=400, detail="Cannot transfer money to yourself.")

    result = await db.execute(select(User).where(User.name == transfer_request.recipient_name))
    recipient = result.scalars().first()
    
    if not recipient:
        raise HTTPException(
            status_code=404,
            detail=f"Recipient '{transfer_request.recipient_name}' not found."
        )

    # Check sender balance
    if current_user.balance < transfer_request.amount:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient funds. Your current balance is ${current_user.balance:.2f}"
        )

    # Perform transfer
    current_user.balance -= transfer_request.amount
    recipient.balance += transfer_request.amount
    
    # Create Transaction record
    transaction = TransactionModel(
        sender_id=current_user.id,
        recipient_id=recipient.id,
        amount=transfer_request.amount,
        type="transfer",
        timestamp=datetime.utcnow()
    )
    
    db.add(transaction)
    await db.commit()
    await db.refresh(current_user)
    await db.refresh(recipient)
    
    return TransferResponse(
        message="Transfer successful!",
        sender_name=current_user.name,
        sender_new_balance=current_user.balance,
        recipient_name=recipient.name,
        recipient_new_balance=recipient.balance,
        amount_transferred=transfer_request.amount
    )

@app.get("/transactions/stats", response_model=TransactionStatsResponse)
async def get_transaction_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get aggregated transaction statistics for the last 7 days"""
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    
    # Fetch transactions from the last 7 days
    result = await db.execute(
        select(TransactionModel)
        .where(
            or_(TransactionModel.sender_id == current_user.id, TransactionModel.recipient_id == current_user.id)
        )
        .where(TransactionModel.timestamp >= seven_days_ago)
        .order_by(TransactionModel.timestamp)
    )
    txs = result.scalars().all()
    
    # Process stats in Python
    stats = defaultdict(lambda: {"income": 0.0, "expense": 0.0})
    
    # Initialize last 7 days with 0
    for i in range(7):
        day = (datetime.utcnow() - timedelta(days=i)).strftime("%Y-%m-%d")
        stats[day]  # Initialize key
        
    for tx in txs:
        day = tx.timestamp.strftime("%Y-%m-%d")
        if tx.recipient_id == current_user.id:
            stats[day]["income"] += tx.amount
        if tx.sender_id == current_user.id:
            stats[day]["expense"] += tx.amount
            
    # Format response
    response_data = []
    for date_str in sorted(stats.keys()):
        response_data.append({
            "date": date_str,
            "income": stats[date_str]["income"],
            "expense": stats[date_str]["expense"]
        })
        
    return TransactionStatsResponse(stats=response_data)

@app.get("/transactions/{username}", response_model=TransactionHistoryResponse)
async def get_transactions(
    username: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get transaction history for a user"""
    if username != current_user.name:
        raise HTTPException(status_code=403, detail="Cannot access other users' transaction history")
    
    result = await db.execute(
        select(TransactionModel)
        .options(selectinload(TransactionModel.sender), selectinload(TransactionModel.recipient))
        .where(or_(TransactionModel.sender_id == current_user.id, TransactionModel.recipient_id == current_user.id))
        .order_by(TransactionModel.timestamp.desc())
    )
    txs = result.scalars().all()
    
    history = []
    for tx in txs:
        if tx.sender_id == current_user.id:
            tx_type = "outgoing"
            other_party_name = tx.recipient.name if tx.recipient else "Unknown"
        else:
            tx_type = "incoming"
            other_party_name = tx.sender.name if tx.sender else "System Deposit"

        history.append({
            "id": str(tx.id),
            "type": tx_type,
            "amount": tx.amount,
            "other_party": other_party_name,
            "timestamp": tx.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        })
    
    return TransactionHistoryResponse(transactions=history)

# ==================== Card Endpoints ====================

@app.get("/cards", response_model=CardListResponse)
async def get_cards(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all cards for the current user"""
    result = await db.execute(select(CardModel).where(CardModel.user_id == current_user.id))
    cards = result.scalars().all()
    
    return CardListResponse(
        cards=[
            CardResponse(
                id=card.id,
                card_number=card.card_number,
                card_holder=card.card_holder,
                expiry_date=card.expiry_date,
                cvv=card.cvv,
                card_type=card.card_type,
                is_frozen=card.is_frozen
            ) for card in cards
        ]
    )

@app.post("/cards", response_model=CardResponse)
async def issue_card(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Issue a new virtual card"""
    # Check if user already has 3 cards (limit)
    result = await db.execute(select(CardModel).where(CardModel.user_id == current_user.id))
    cards = result.scalars().all()
    if len(cards) >= 3:
        raise HTTPException(status_code=400, detail="Card limit reached (max 3 cards)")
        
    number, expiry, cvv, card_type = generate_card_details()
    
    # Ensure uniqueness (though probability of collision is low)
    while True:
        existing = await db.execute(select(CardModel).where(CardModel.card_number == number))
        if not existing.scalars().first():
            break
        number, _, _, _ = generate_card_details()
        
    new_card = CardModel(
        user_id=current_user.id,
        card_number=number,
        card_holder=current_user.name.upper(),
        expiry_date=expiry,
        cvv=cvv,
        card_type=card_type
    )
    
    db.add(new_card)
    await db.commit()
    await db.refresh(new_card)
    
    return CardResponse(
        id=new_card.id,
        card_number=new_card.card_number,
        card_holder=new_card.card_holder,
        expiry_date=new_card.expiry_date,
        cvv=new_card.cvv,
        card_type=new_card.card_type,
        is_frozen=new_card.is_frozen
    )

@app.post("/cards/{card_id}/freeze", response_model=CardResponse)
async def toggle_freeze_card(
    card_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Freeze or unfreeze a card"""
    result = await db.execute(select(CardModel).where(CardModel.id == card_id, CardModel.user_id == current_user.id))
    card = result.scalars().first()
    
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
        
    card.is_frozen = not card.is_frozen
    await db.commit()
    await db.refresh(card)
    
    return CardResponse(
        id=card.id,
        card_number=card.card_number,
        card_holder=card.card_holder,
        expiry_date=card.expiry_date,
        cvv=card.cvv,
        card_type=card.card_type,
        is_frozen=card.is_frozen
    )

@app.get("/me", response_model=AuthResponse)
async def read_users_me(current_user: User = Depends(get_current_user)):
    """
    Get current user details
    """
    return AuthResponse(
        name=current_user.name,
        bank_balance=current_user.balance,
        message="User details fetched successfully"
    )

@app.get("/users")
async def list_users(db: AsyncSession = Depends(get_db)):
    """List all users (for testing purposes only - remove in production)"""
    result = await db.execute(select(User))
    users = result.scalars().all()
    return {
        "users": [
            {
                "name": user.name,
                "balance": user.balance
            }
            for user in users
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
