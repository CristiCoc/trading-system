import os
from dotenv import load_dotenv
import ccxt

load_dotenv('API_KRAKEN.env')

kraken = ccxt.kraken({
    'apiKey': os.getenv('KRAKEN_API_KEY'),
    'secret': os.getenv('KRAKEN_SECRET'),
})

try:
    balance = kraken.fetch_balance()
    print("Conectare reusita!")
    print("Sold:", balance['total'])
except Exception as e:
    print("Eroare:", e)