import psutil
import socket
import platform
import getpass
import time
import json
import os
import requests
from datetime import datetime
from pathlib import Path


MONITORING_INTERVAL_MINUTES = 1
ENABLE_LOGGING = True
LOG_FILENAME = "disk_monitor.json"
DISK_THRESHOLD_PERCENT = 75  

def get_display_name():
    """Get the user's full display name"""
    try:
        if platform.system() == 'Windows':
            import ctypes
            GetUserNameEx = ctypes.windll.secur32.GetUserNameExW
            NameDisplay = 3
            
            size = ctypes.pointer(ctypes.c_ulong(0))
            GetUserNameEx(NameDisplay, None, size)
            
            nameBuffer = ctypes.create_unicode_buffer(size.contents.value)
            GetUserNameEx(NameDisplay, nameBuffer, size)
            
            return nameBuffer.value
        else:
            return getpass.getuser()
    except:
        return getpass.getuser()
    
def get_public_ip():
    """Get public IP address"""
    try:
        # Try multiple services for reliability
        services = [
            'https://api.ipify.org?format=json',
            'https://ipinfo.io/json',
            'https://api.my-ip.io/ip.json'
        ]
        
        for service in services:
            try:
                response = requests.get(service, timeout=5)
                if response.status_code == 200:
                    data = response.json()
                    # Different services have different response formats
                    if 'ip' in data:
                        return data['ip']
                    elif 'IP' in data:
                        return data['IP']
            except:
                continue
        
        return "Unable to get IP"
    except Exception as e:
        print(f"⚠️  Could not get public IP: {e}")
        return "Unable to get IP"


def get_country_from_ip(ip_address):
    """Get country from IP address using geolocation API"""
    if ip_address == "Unable to get IP":
        return "Unknown"
    
    try:
        # Using ip-api.com (free, no auth required, 45 requests/min)
        response = requests.get(f"http://ip-api.com/json/{ip_address}", timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            if data['status'] == 'success':
                return data['country']
        
        return "Unknown"
    except Exception as e:
        print(f"⚠️  Could not determine country from IP: {e}")
        return "Unknown"


def bytes_to_gb(bytes_value):
    """Convert bytes to GB"""
    return round(bytes_value / (1024**3), 2)


def get_folder_size(path):
    """Calculate total size of a folder in bytes"""
    total_size = 0
    try:
        if os.path.exists(path):
            for dirpath, dirnames, filenames in os.walk(path):
                for filename in filenames:
                    filepath = os.path.join(dirpath, filename)
                    try:
                        total_size += os.path.getsize(filepath)
                    except (OSError, FileNotFoundError):
                        continue
    except (OSError, PermissionError):
        pass
    return total_size


def get_cache_locations():
    """Get all cache file locations"""
    username = getpass.getuser()
    user_profile = os.environ.get('USERPROFILE', f'C:\\Users\\{username}')
    localappdata = os.environ.get('LOCALAPPDATA', f'{user_profile}\\AppData\\Local')
    temp = os.environ.get('TEMP', f'{localappdata}\\Temp')
    
    cache_locations = {
        'google_drive': [
            f"{localappdata}\\Google\\DriveFS",
            f"{localappdata}\\Google\\Drive"
        ],
        'windows_cache': [
            temp,
            f"C:\\Windows\\Temp",
            f"{localappdata}\\Microsoft\\Windows\\INetCache",
            f"C:\\Windows\\Prefetch",
            f"C:\\Windows\\SoftwareDistribution\\Download"
        ],
        'revit_collaboration': []
    }
    
    # Add Revit collaboration cache for versions 2020-2026
    revit_base_path = f"{localappdata}\\Autodesk\\Revit"
    for year in range(2020, 2027):
        revit_cache_path = f"{revit_base_path}\\Autodesk Revit {year}\\CollaborationCache"
        cache_locations['revit_collaboration'].append(revit_cache_path)
    
    return cache_locations


def scan_cache_files():
    """Scan and report cache file sizes"""
    print("\n" + "="*60)
    print("🔍 SCANNING CACHE FILES...")
    print("="*60)
    
    cache_locations = get_cache_locations()
    cache_data = {
        'total_cache_size_gb': 0,
        'categories': {}
    }
    
    total_cache_bytes = 0
    
    for category, paths in cache_locations.items():
        category_size = 0
        found_paths = []
        
        for path in paths:
            if os.path.exists(path):
                size = get_folder_size(path)
                if size > 0:
                    category_size += size
                    found_paths.append({
                        'path': path,
                        'size_gb': bytes_to_gb(size),
                        'exists': True
                    })
            else:
                found_paths.append({
                    'path': path,
                    'size_gb': 0,
                    'exists': False
                })
        
        total_cache_bytes += category_size
        cache_data['categories'][category] = {
            'total_size_gb': bytes_to_gb(category_size),
            'locations': found_paths
        }
        
        # Display only category totals
        category_name = category.replace('_', ' ').title()
        print(f"📁 {category_name}: {bytes_to_gb(category_size)} GB")
    
    cache_data['total_cache_size_gb'] = bytes_to_gb(total_cache_bytes)
    
    print("="*60)
    print(f"💾 TOTAL CACHE SIZE: {cache_data['total_cache_size_gb']} GB")
    print("="*60)
    
    return cache_data


def get_system_info():
    """Get all system and disk information"""
    # 1. Display Name
    display_name = get_display_name()
    
    # 2. Username
    username = getpass.getuser()
    
    # 3. Host Name
    hostname = platform.node()
    
    # 4. Get PUBLIC IP Address
    ip_address = get_public_ip()
    
    # 5. Country (from IP geolocation)
    country = get_country_from_ip(ip_address)
    
    # 6-8. Disk Information
    disk = psutil.disk_usage('/')
    total_disk = round(disk.total / (1024**3), 2)
    used_disk = round(disk.used / (1024**3), 2)
    current_disk = round(disk.free / (1024**3), 2)
    
    return {
        'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'display_name': display_name,
        'username': username,
        'hostname': hostname,
        'country': country,
        'ip_address': ip_address,
        'total_disk_gb': total_disk,
        'current_disk_gb': current_disk,
        'used_disk_gb': used_disk,
        'disk_usage_percent': disk.percent
    }


def display_info(info):
    """Display information to console"""
    print("\n" + "="*60)
    print(f"DISK MONITORING REPORT - {info['timestamp']}")
    print("="*60)
    print(f"1. Display Name:  {info['display_name']}")
    print(f"2. Username:      {info['username']}")
    print(f"3. Host Name:     {info['hostname']}")
    print(f"4. Country:       {info['country']}")
    print(f"5. IP Address:    {info['ip_address']}")
    print(f"6. Total Disk:    {info['total_disk_gb']} GB")
    print(f"7. Current Disk:  {info['current_disk_gb']} GB (Available)")
    print(f"8. Used Disk:     {info['used_disk_gb']} GB ({info['disk_usage_percent']}%)")
    
    # Highlight if threshold exceeded
    if info['disk_usage_percent'] >= DISK_THRESHOLD_PERCENT:
        print(f"\n⚠️  WARNING: Disk usage is at {info['disk_usage_percent']}%")
        print(f"⚠️  Threshold of {DISK_THRESHOLD_PERCENT}% exceeded!")
    
    print("="*60)


def save_to_json(info, filename=LOG_FILENAME):
    """Save information to JSON file"""
    if os.path.exists(filename):
        with open(filename, 'r', encoding='utf-8') as f:
            try:
                data = json.load(f)
            except json.JSONDecodeError:
                data = []
    else:
        data = []
    
    data.append(info)
    
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def start_monitoring():
    """Main monitoring function"""
    print(f"\n🔍 Starting Disk Monitoring...")
    print(f"⏱️  Interval: Every {MONITORING_INTERVAL_MINUTES} minute(s)")
    print(f"💾 Logging: {'Enabled' if ENABLE_LOGGING else 'Disabled'}")
    print(f"⚠️  Disk Threshold: {DISK_THRESHOLD_PERCENT}%")
    if ENABLE_LOGGING:
        print(f"📁 Log File: {LOG_FILENAME}")
    print("\nPress Ctrl+C to stop monitoring\n")
    
    try:
        while True:
            # Get system info
            info = get_system_info()
            
            # Display to console
            display_info(info)
            
            # Check if threshold exceeded and add cache data
            if info['disk_usage_percent'] >= DISK_THRESHOLD_PERCENT:
                print(f"\n🚨 DISK THRESHOLD EXCEEDED! Scanning cache files...")
                cache_data = scan_cache_files()
                info['cache_scan'] = cache_data
            
            # Save to JSON file if enabled
            if ENABLE_LOGGING:
                save_to_json(info)
                print(f"✅ Saved to {LOG_FILENAME}")
            
            # Wait for the specified interval
            print(f"\n⏳ Next check in {MONITORING_INTERVAL_MINUTES} minute(s)...")
            time.sleep(MONITORING_INTERVAL_MINUTES * 60)
            
    except KeyboardInterrupt:
        print("\n\n❌ Monitoring stopped by user.")
        print("Thank you for using Disk Monitor!")


if __name__ == "__main__":
    start_monitoring()