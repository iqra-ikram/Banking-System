from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    hashed_pin = Column(String)  # Store hashed PIN
    balance = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    transactions_sent = relationship("Transaction", foreign_keys="Transaction.sender_id", back_populates="sender")
    transactions_received = relationship("Transaction", foreign_keys="Transaction.recipient_id", back_populates="recipient")
    cards = relationship("Card", back_populates="owner")

class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    amount = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow)
    type = Column(String) # "incoming" or "outgoing" (legacy field, but useful for frontend)
    
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=True) # Nullable for deposits
    recipient_id = Column(Integer, ForeignKey("users.id"), nullable=True) # Nullable for withdrawals? Or maybe just internal transfers.
    
    sender = relationship("User", foreign_keys="Transaction.sender_id", back_populates="transactions_sent")
    recipient = relationship("User", foreign_keys="Transaction.recipient_id", back_populates="transactions_received")

class Card(Base):
    __tablename__ = "cards"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    card_number = Column(String, unique=True) # 16 digits
    card_holder = Column(String)
    expiry_date = Column(String) # MM/YY
    cvv = Column(String) # 3 digits
    card_type = Column(String) # Visa/Mastercard
    is_frozen = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="cards")
