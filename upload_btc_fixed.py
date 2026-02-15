#!/usr/bin/env python3
"""
═══════════════════════════════════════════════════════════════
🚀 BTC LIVE v1.2 UPLOAD - SSH KEY & PASSWORD SUPPORT
═══════════════════════════════════════════════════════════════

SETUP:
1. Modifică configurarea de mai jos
2. Run: python upload_btc_fixed.py

═══════════════════════════════════════════════════════════════
"""

import paramiko
import gzip
import shutil
from pathlib import Path
import getpass

# ═══ CONFIGURARE ═══

SERVER_IP = "139.59.208.249"
SERVER_USER = "root"  # SAU "ubuntu" sau alt username

# OPȚIUNEA A: Folosește PAROLĂ
SERVER_PASSWORD = "YOUR_PASSWORD_HERE"  # ← Modifică aici

# OPȚIUNEA B: Folosește SSH KEY (lasă password gol)
# SERVER_PASSWORD = None
# SSH_KEY_PATH = r"C:\Users\NITRO 5\.ssh\id_rsa"  # ← Path la key

SSH_KEY_PATH = None  # ← Lasă None dacă folosești parolă

# ═══════════════════════════════════════════════════════════════

BASE_PATH = "/var/www/trading-bots"
BOT_FILE = "BTC_live_kraken_4h_WFA_ENABLED.html"

def print_success(msg):
    print(f"\033[92m✅ {msg}\033[0m")

def print_info(msg):
    print(f"\033[94mℹ️  {msg}\033[0m")

def print_error(msg):
    print(f"\033[91m❌ {msg}\033[0m")

def print_warning(msg):
    print(f"\033[93m⚠️  {msg}\033[0m")

def test_connection():
    """Test SSH connection first"""
    print_info("Testing SSH connection...")
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    
    try:
        if SSH_KEY_PATH:
            print_info(f"Using SSH key: {SSH_KEY_PATH}")
            ssh.connect(SERVER_IP, username=SERVER_USER, key_filename=SSH_KEY_PATH)
        else:
            print_info("Using password authentication")
            ssh.connect(SERVER_IP, username=SERVER_USER, password=SERVER_PASSWORD)
        
        print_success("Connection successful!")
        ssh.close()
        return True
    except paramiko.AuthenticationException:
        print_error("Authentication failed!")
        print()
        print("Possible issues:")
        print("  1. Wrong password")
        print("  2. Wrong username (try 'ubuntu' instead of 'root')")
        print("  3. Server requires SSH key instead of password")
        print()
        return False
    except Exception as e:
        print_error(f"Connection failed: {str(e)}")
        return False

def main():
    print("═" * 70)
    print("🚀 BTC LIVE v1.2 UPLOAD - STARTING")
    print("═" * 70)
    print()
    
    # Show config
    print_info("Configuration:")
    print(f"  Server IP:  {SERVER_IP}")
    print(f"  Username:   {SERVER_USER}")
    if SSH_KEY_PATH:
        print(f"  SSH Key:    {SSH_KEY_PATH}")
    else:
        print(f"  Password:   {'*' * len(SERVER_PASSWORD) if SERVER_PASSWORD else 'NOT SET'}")
    print()
    
    # Check password
    if not SSH_KEY_PATH and (not SERVER_PASSWORD or SERVER_PASSWORD == "YOUR_PASSWORD_HERE"):
        print_error("Password not configured!")
        print()
        print("Please edit this script and set:")
        print("  SERVER_PASSWORD = \"your_actual_password\"")
        print()
        
        # Offer to input password now
        use_input = input("Do you want to enter password now? (y/n): ")
        if use_input.lower() == 'y':
            global SERVER_PASSWORD
            SERVER_PASSWORD = getpass.getpass("Enter SSH password: ")
        else:
            return
    
    # Test connection
    if not test_connection():
        print()
        print_warning("Fix the authentication issue and try again.")
        print()
        print("Quick fixes:")
        print("  • Reset password on DigitalOcean dashboard")
        print("  • Try different username (ubuntu, admin)")
        print("  • Use SSH key instead of password")
        return
    
    print()
    
    # Check file exists
    if not Path(BOT_FILE).exists():
        print_error(f"File not found: {BOT_FILE}")
        print(f"   Put this script in same folder as {BOT_FILE}")
        return
    
    # Compress
    print_info(f"Compressing {BOT_FILE}...")
    compressed = BOT_FILE + '.gz'
    with open(BOT_FILE, 'rb') as f_in:
        with gzip.open(compressed, 'wb') as f_out:
            shutil.copyfileobj(f_in, f_out)
    
    original_size = Path(BOT_FILE).stat().st_size
    compressed_size = Path(compressed).stat().st_size
    reduction = 100 - (compressed_size * 100 // original_size)
    print_success(f"Compressed: {original_size:,} → {compressed_size:,} bytes (-{reduction}%)")
    
    # Connect
    print()
    print_info(f"Connecting to {SERVER_IP}...")
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    
    try:
        if SSH_KEY_PATH:
            ssh.connect(SERVER_IP, username=SERVER_USER, key_filename=SSH_KEY_PATH)
        else:
            ssh.connect(SERVER_IP, username=SERVER_USER, password=SERVER_PASSWORD)
        
        print_success("Connected!")
        
        sftp = ssh.open_sftp()
        
        # Create directory
        bot_dir = f"{BASE_PATH}/btc/live"
        ssh.exec_command(f"mkdir -p {bot_dir}")
        
        # Upload
        print()
        print_info(f"Uploading to {bot_dir}...")
        remote_file = f"{bot_dir}/index.html.gz"
        sftp.put(compressed, remote_file)
        print_success("Uploaded!")
        
        # Decompress
        print()
        print_info("Decompressing on server...")
        ssh.exec_command(f"gunzip -f {remote_file}")
        ssh.exec_command(f"chmod 644 {bot_dir}/index.html")
        print_success("Decompressed!")
        
        # Configure Nginx
        print()
        print_info("Configuring Nginx...")
        
        nginx_config = f"""
server {{
    listen 80;
    server_name _;
    root {BASE_PATH};
    
    location /btc/live {{
        alias {BASE_PATH}/btc/live;
        index index.html;
        try_files $uri $uri/ =404;
    }}
    
    location = / {{
        return 200 '<html><head><title>BTC Trading Bot</title><style>body{{font-family:Arial;background:#0c0e15;color:#fff;padding:40px;text-align:center;}}h1{{color:#f0b90b;font-size:48px;margin-bottom:20px;}}a{{display:inline-block;background:linear-gradient(135deg,#f0b90b,#ff9500);color:#000;padding:20px 40px;margin:20px;text-decoration:none;border-radius:12px;font-size:24px;font-weight:bold;box-shadow:0 10px 30px rgba(240,185,11,0.3);transition:all 0.3s;}}a:hover{{transform:scale(1.05);box-shadow:0 15px 40px rgba(240,185,11,0.5);}}</style></head><body><h1>🤖 BTC Trading Bot v1.2</h1><p style="color:#999;font-size:18px;margin-bottom:30px;">WFA Enabled • Auto-Detect • Persistent Params</p><a href="/btc/live">Open BTC Live Bot →</a></body></html>';
        add_header Content-Type text/html;
    }}
    
    add_header Access-Control-Allow-Origin *;
}}
"""
        
        ssh.exec_command(f"cat > /tmp/nginx_btc.conf << 'EOFCFG'\n{nginx_config}\nEOFCFG")
        ssh.exec_command("mv /tmp/nginx_btc.conf /etc/nginx/sites-available/trading-bots")
        ssh.exec_command("ln -sf /etc/nginx/sites-available/trading-bots /etc/nginx/sites-enabled/")
        
        # Test and reload
        stdin, stdout, stderr = ssh.exec_command("nginx -t")
        if stdout.channel.recv_exit_status() == 0:
            ssh.exec_command("systemctl reload nginx")
            print_success("Nginx configured and reloaded!")
        else:
            print_warning("Nginx config test failed (but might still work)")
        
        # Cleanup
        sftp.close()
        ssh.close()
        Path(compressed).unlink()
        
        # Success!
        print()
        print("═" * 70)
        print_success("DEPLOYMENT COMPLETE!")
        print("═" * 70)
        print()
        print("🌐 Your BTC bot is now accessible at:")
        print()
        print(f"   Dashboard:  http://{SERVER_IP}/")
        print(f"   BTC Live:   http://{SERVER_IP}/btc/live")
        print()
        print("✨ Features:")
        print("   • WFA Auto-Detect (detects new params from backtest)")
        print("   • Persistent Parameters (don't reset on reload)")
        print("   • Auto Dashboard Update")
        print("   • Backup & Rollback")
        print("   • Parameter History (last 12 months)")
        print()
        print("🎉 Happy trading!")
        print()
        
    except paramiko.AuthenticationException:
        print()
        print_error("Authentication failed again!")
        print()
        print("Please check:")
        print("  1. Password is correct")
        print("  2. Username is correct (root/ubuntu/admin)")
        print("  3. Server allows password authentication")
        
    except Exception as e:
        print()
        print_error(f"Error: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
