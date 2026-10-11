import random
from datetime import datetime, timedelta
from typing import List, Dict, Any

DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

MENUS = {
    "Monday": ["Rice, Sambar, Chicken Curry, Veg Subzi", "Rice, Rasam, Fish Fry, Potato Poriyal"],
    "Tuesday": ["Chapati, Dal Tadka, Mix Veg, Curd Rice", "Roti, Paneer Butter Masala, Jeera Rice"],
    "Wednesday": ["Special Biryani, Raita, Egg Curry, Gravy", "Veg Pulao, Paneer Masala, Salad"],
    "Thursday": ["Variety Rice (Lemon/Tomato), Curd Rice, Kootu", "Rice, Kara Kuzhambu, Eggplant Fry, Appalam"],
    "Friday": ["Ghee Rice, Chicken Chukka, Veg Kurma, Payasam", "Veg Fried Rice, Manchurian, Spring Roll"],
    "Saturday": ["Light Meal: Lemon Rice, Upma, Chutney", "Pongal, Vadai, Sambar, Coffee"]
}

def generate_synthetic_demo_records(count: int = 100) -> List[Dict[str, Any]]:
    """
    Generates approximately 100 realistic synthetic canteen records.
    Explicitly marked as synthetic demo data.
    """
    rng = random.Random(42)
    records = []
    end_date = datetime(2026, 9, 17)
    current_date = end_date - timedelta(days=120)
    
    while len(records) < count:
        day_name = current_date.strftime("%A")
        
        if day_name in DAYS:
            date_str = current_date.strftime("%Y-%m-%d")
            
            # Base attendance logic with day variation
            if day_name == "Monday":
                base_attendance = rng.randint(860, 960)
                menu = rng.choice(MENUS["Monday"])
                special = "No"
            elif day_name == "Tuesday":
                base_attendance = rng.randint(820, 920)
                menu = rng.choice(MENUS["Tuesday"])
                special = "No"
            elif day_name == "Wednesday":
                base_attendance = rng.randint(900, 1000)
                menu = rng.choice(MENUS["Wednesday"])
                # Occasional special event
                special = "Campus Tech Fest" if rng.random() < 0.15 else "No"
                if special != "No":
                    base_attendance += 100
            elif day_name == "Thursday":
                base_attendance = rng.randint(780, 880)
                menu = rng.choice(MENUS["Thursday"])
                special = "No"
            elif day_name == "Friday":
                base_attendance = rng.randint(730, 830)
                menu = rng.choice(MENUS["Friday"])
                special = "Sports Meet" if rng.random() < 0.1 else "No"
            elif day_name == "Saturday":
                base_attendance = rng.randint(420, 520)
                menu = rng.choice(MENUS["Saturday"])
                special = "No"

            # Historical preparation strategy (canteen preps ~5-10% buffer usually)
            prep_buffer = rng.uniform(1.03, 1.09)
            meals_prepared = int(round(base_attendance * prep_buffer))
            
            # Consumption rate ~86% - 94%
            consumption_rate = rng.uniform(0.86, 0.93)
            
            # Thursdays in our demo set exhibit slightly higher waste (approx 6-8% higher overprepping gap)
            if day_name == "Thursday":
                consumption_rate -= 0.05
                meals_prepared += rng.randint(15, 30)

            meals_served = int(round(base_attendance * consumption_rate))
            meals_served = min(meals_served, meals_prepared)
            
            meals_wasted = max(0, meals_prepared - meals_served)

            records.append({
                "date": date_str,
                "day_of_week": day_name,
                "attendance": base_attendance,
                "meals_prepared": meals_prepared,
                "meals_served": meals_served,
                "meals_wasted": meals_wasted,
                "menu": menu,
                "special_event": special,
                "is_demo": True
            })
        current_date += timedelta(days=1)

    return records
