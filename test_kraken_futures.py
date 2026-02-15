import os
from dotenv import load_dotenv
import ccxt

load_dotenv('API_KRAKEN.env')

kraken = ccxt.krakenfutures({
    'apiKey': os.getenv('KRAKEN_API_KEY'),
    'secret': os.getenv('KRAKEN_SECRET'),
})

try:
    balance = kraken.fetch_balance()
    print("Conectare reusita la Kraken Futures!")
    print("Sold:", balance['total'])
except Exception as e:
    print("Eroare:", e)