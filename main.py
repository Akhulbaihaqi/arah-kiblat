import http.server
import socketserver
import json
import math
import webbrowser
import os
from datetime import datetime, date, timedelta
from urllib.parse import urlparse, parse_qs

PORT = 8000

class PrayerTimesCalculator:
    def __init__(self, lat, lng, timezone=7):
        self.lat = lat
        self.lng = lng
        self.timezone = timezone
        # Kemenag RI Standard: Fajr 20, Isha 18
        self.fajr_angle = 20
        self.isha_angle = 18
        self.ikhtiyat = 2 # Menit tambahan pengaman (Kemenag)

    def calculate_times(self, year, month, day):
        # Dasar perhitungan astronomi
        d = self.get_julian_date(year, month, day) - 2451545.0
        g = (357.529 + 0.98560028 * d) % 360
        q = (280.459 + 0.98564736 * d) % 360
        L = (q + 1.915 * math.sin(math.radians(g)) + 0.020 * math.sin(math.radians(2 * g))) % 360
        
        R = 1.00014 - 0.01671 * math.cos(math.radians(g)) - 0.00014 * math.cos(math.radians(2 * g))
        e = 23.439 - 0.00000036 * d
        RA = math.degrees(math.atan2(math.cos(math.radians(e)) * math.sin(math.radians(L)), math.cos(math.radians(L)))) / 15
        
        decl = math.degrees(math.asin(math.sin(math.radians(e)) * math.sin(math.radians(L))))
        eqt = q/15 - RA
        if eqt > 24: eqt -= 24
        if eqt < -24: eqt += 24

        def hour_angle(angle, decl, lat):
            try:
                val = (math.sin(math.radians(-angle)) - math.sin(math.radians(lat)) * math.sin(math.radians(decl))) / (math.cos(math.radians(lat)) * math.cos(math.radians(decl)))
                return math.degrees(math.acos(val)) / 15
            except: return 0

        # Transit (Dhuhr)
        base = 12 + self.timezone - self.lng/15 - eqt
        
        # Fajr, Sunrise, Maghrib, Isha
        ha_fajr = hour_angle(self.fajr_angle, decl, self.lat)
        ha_sunrise = hour_angle(0.833, decl, self.lat)
        ha_isha = hour_angle(self.isha_angle, decl, self.lat)

        # Asr (Syafi'i)
        val_asr = math.tan(math.radians(abs(self.lat - decl))) + 1
        ha_asr = math.degrees(math.acos((math.sin(math.radians(90 - math.degrees(math.atan(val_asr)))) - math.sin(math.radians(self.lat)) * math.sin(math.radians(decl))) / (math.cos(math.radians(self.lat)) * math.cos(math.radians(decl))))) / 15

        # Format dengan tambahan Ikhtiyat (kecuali Sunrise/Imsak diproses khusus)
        times = {
            "Fajr": self.format_time(base - ha_fajr, self.ikhtiyat),
            "Sunrise": self.format_time(base - ha_sunrise, 0), # Terbit murni
            "Dhuhr": self.format_time(base, self.ikhtiyat),
            "Asr": self.format_time(base + ha_asr, self.ikhtiyat),
            "Maghrib": self.format_time(base + ha_sunrise, self.ikhtiyat),
            "Isha": self.format_time(base + ha_isha, self.ikhtiyat),
            "Imsak": self.format_time(base - ha_fajr, -10 + self.ikhtiyat) # Imsak = Subuh - 10 menit
        }
        return times

    def get_julian_date(self, year, month, day):
        if month <= 2:
            year -= 1
            month += 12
        A = math.floor(year/100)
        B = 2 - A + math.floor(A/4)
        return math.floor(365.25*(year+4716)) + math.floor(30.6001*(month+1)) + day + B - 1524.5

    def format_time(self, decimal_hours, extra_minutes=0):
        # Tambahkan extra_minutes (Ikhtiyat)
        decimal_hours = (decimal_hours % 24) + (extra_minutes / 60)
        hours = int(decimal_hours)
        minutes = int((decimal_hours - hours) * 60)
        seconds = int(round((((decimal_hours - hours) * 60) - minutes) * 60))
        
        # Handle overflow seconds/minutes
        if seconds >= 60:
            minutes += 1
            seconds -= 60
        if minutes >= 60:
            hours += 1
            minutes -= 60
        
        return f"{hours % 24:02d}:{minutes:02d}:{seconds:02d}"

class MyHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed_path = urlparse(self.path)
        if parsed_path.path == '/calculate':
            self.handle_qibla()
        elif parsed_path.path == '/prayer_times':
            self.handle_prayer_times()
        else:
            super().do_GET()

    def handle_qibla(self):
        query = parse_qs(urlparse(self.path).query)
        try:
            lat = float(query.get('lat', [0])[0])
            lng = float(query.get('lng', [0])[0])
            
            lat_k = math.radians(21.422487)
            lng_k = math.radians(39.826206)
            lat_u = math.radians(lat)
            lng_u = math.radians(lng)
            
            delta_lng = lng_k - lng_u
            y = math.sin(delta_lng)
            x = math.cos(lat_u) * math.tan(lat_k) - math.sin(lat_u) * math.cos(delta_lng)
            
            qibla_bearing = math.degrees(math.atan2(y, x))
            qibla_bearing = (qibla_bearing + 360) % 360
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"qibla_bearing": qibla_bearing}).encode())
        except Exception as e:
            self.send_error(400, str(e))

    def handle_prayer_times(self):
        query = parse_qs(urlparse(self.path).query)
        try:
            lat = float(query.get('lat', [-6.2])[0])
            lng = float(query.get('lng', [106.8])[0])
            year = int(query.get('year', [datetime.now().year])[0])
            month = int(query.get('month', [datetime.now().month])[0])
            tz = int(query.get('tz', [7])[0]) # Default WIB
            
            calc = PrayerTimesCalculator(lat, lng, tz)
            results = []
            
            # Mendapatkan jumlah hari dalam bulan tsb
            if month == 12:
                next_month = date(year + 1, 1, 1)
            else:
                next_month = date(year, month + 1, 1)
            
            num_days = (next_month - date(year, month, 1)).days
            
            for d in range(1, num_days + 1):
                times = calc.calculate_times(year, month, d)
                results.append({
                    "day": f"{d:02d}",
                    "month": f"{month:02d}",
                    "year": str(year),
                    "timings": times
                })
                
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(results).encode())
        except Exception as e:
            self.send_error(400, str(e))

if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), MyHandler) as httpd:
        print(f"Server berjalan di port {PORT}")
        webbrowser.open(f"http://localhost:{PORT}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            httpd.shutdown()
