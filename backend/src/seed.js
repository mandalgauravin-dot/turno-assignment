const { v4: uuidv4 } = require('uuid');

const vehicles = [
  { brand: 'Toyota', name: 'Camry', price: 2800000, fuel_type: 'Petrol', image_url: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400', description: 'The Toyota Camry is a reliable midsize sedan known for its comfort, fuel efficiency, and advanced safety features.', horsepower: 203, mileage: '14.5 km/l', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Pearl White' },
  { brand: 'Toyota', name: 'Fortuner', price: 3700000, fuel_type: 'Diesel', image_url: 'https://images.unsplash.com/photo-1625231334168-24f10d17093b?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1625231334168-24f10d17093b?w=400', description: 'The Toyota Fortuner is a powerful SUV built for both city driving and off-road adventures.', horsepower: 204, mileage: '10.0 km/l', transmission: 'Automatic', seating_capacity: 7, year: 2024, color: 'Attitude Black' },
  { brand: 'Toyota', name: 'Innova Crysta', price: 2100000, fuel_type: 'Diesel', image_url: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0637?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0637?w=400', description: 'Indias most loved MPV, the Innova Crysta offers unmatched comfort and reliability for families.', horsepower: 150, mileage: '11.36 km/l', transmission: 'Manual', seating_capacity: 7, year: 2024, color: 'Super White' },
  { brand: 'Honda', name: 'City', price: 1200000, fuel_type: 'Petrol', image_url: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=400', description: 'The Honda City is a premium sedan offering a perfect blend of style, performance, and fuel efficiency.', horsepower: 121, mileage: '17.8 km/l', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Platinum White Pearl' },
  { brand: 'Honda', name: 'Civic', price: 2000000, fuel_type: 'Petrol', image_url: 'https://images.unsplash.com/photo-1606611013016-969c19ba27a5?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1606611013016-969c19ba27a5?w=400', description: 'The Honda Civic delivers sporty performance with a sophisticated design and cutting-edge technology.', horsepower: 158, mileage: '15.0 km/l', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Rallye Red' },
  { brand: 'Honda', name: 'Amaze', price: 800000, fuel_type: 'Petrol', image_url: 'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?w=400', description: 'The Honda Amaze is a compact sedan that amazes with its spacious interior and excellent mileage.', horsepower: 90, mileage: '18.6 km/l', transmission: 'Manual', seating_capacity: 5, year: 2024, color: 'Lunar Silver Metallic' },
  { brand: 'Hyundai', name: 'Creta', price: 1500000, fuel_type: 'Petrol', image_url: 'https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=400', description: 'The Hyundai Creta is Indias most popular SUV, featuring connected car technology and bold styling.', horsepower: 115, mileage: '16.8 km/l', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Titan Grey' },
  { brand: 'Hyundai', name: 'Ioniq 5', price: 4500000, fuel_type: 'Electric', image_url: 'https://images.unsplash.com/photo-1664199042461-05b2e06fee65?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1664199042461-05b2e06fee65?w=400', description: 'The Hyundai Ioniq 5 is a futuristic electric SUV with ultra-fast charging and a spacious, eco-friendly interior.', horsepower: 325, mileage: '631 km range', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Digital Teal' },
  { brand: 'Hyundai', name: 'Verna', price: 1100000, fuel_type: 'Petrol', image_url: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400', description: 'The Hyundai Verna is a feature-rich sedan with premium interiors and advanced ADAS technology.', horsepower: 115, mileage: '17.4 km/l', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Fiery Red' },
  { brand: 'Tata', name: 'Nexon EV', price: 1500000, fuel_type: 'Electric', image_url: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=400', description: 'The Tata Nexon EV is Indias bestselling electric SUV with a long range and peppy performance.', horsepower: 143, mileage: '465 km range', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Pristine White' },
  { brand: 'Tata', name: 'Harrier', price: 1800000, fuel_type: 'Diesel', image_url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400', description: 'The Tata Harrier is a premium SUV built on the Land Rover-derived OMEGA platform for supreme comfort.', horsepower: 170, mileage: '14.6 km/l', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Daytona Grey' },
  { brand: 'Tata', name: 'Punch', price: 600000, fuel_type: 'Petrol', image_url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400', description: 'The Tata Punch is a micro SUV that packs a punch with its rugged design and 5-star safety rating.', horsepower: 86, mileage: '18.97 km/l', transmission: 'Manual', seating_capacity: 5, year: 2024, color: 'Tornado Blue' },
  { brand: 'Mahindra', name: 'XUV700', price: 2200000, fuel_type: 'Diesel', image_url: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=400', description: 'The Mahindra XUV700 is a tech-loaded SUV featuring ADAS, twin screens, and powerful engine options.', horsepower: 185, mileage: '13.0 km/l', transmission: 'Automatic', seating_capacity: 7, year: 2024, color: 'Everest White' },
  { brand: 'Mahindra', name: 'Thar', price: 1600000, fuel_type: 'Diesel', image_url: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400', description: 'The Mahindra Thar is an iconic lifestyle off-roader that dominates any terrain with ease.', horsepower: 130, mileage: '11.5 km/l', transmission: 'Manual', seating_capacity: 4, year: 2024, color: 'Napoli Black' },
  { brand: 'Mahindra', name: 'Scorpio N', price: 1400000, fuel_type: 'Diesel', image_url: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400', description: 'The Mahindra Scorpio N is the Big Daddy of SUVs, offering commanding road presence and robust performance.', horsepower: 175, mileage: '12.05 km/l', transmission: 'Automatic', seating_capacity: 7, year: 2024, color: 'Royal Gold' },
  { brand: 'BMW', name: '3 Series', price: 4700000, fuel_type: 'Petrol', image_url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400', description: 'The BMW 3 Series is the ultimate driving machine, delivering exhilarating performance with luxury.', horsepower: 258, mileage: '12.5 km/l', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Alpine White' },
  { brand: 'BMW', name: 'iX', price: 12000000, fuel_type: 'Electric', image_url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=400', description: 'The BMW iX is a luxury electric SAV with over 600 km range and cutting-edge autonomous driving features.', horsepower: 523, mileage: '630 km range', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Storm Bay' },
  { brand: 'Mercedes-Benz', name: 'C-Class', price: 5700000, fuel_type: 'Petrol', image_url: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400', description: 'The Mercedes-Benz C-Class sets the benchmark for luxury sedans with its refined elegance and technology.', horsepower: 258, mileage: '11.8 km/l', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'Obsidian Black' },
  { brand: 'Mercedes-Benz', name: 'EQS', price: 18000000, fuel_type: 'Electric', image_url: 'https://images.unsplash.com/photo-1625084254052-9378695a437c?w=800', thumbnail_url: 'https://images.unsplash.com/photo-1625084254052-9378695a437c?w=400', description: 'The Mercedes-Benz EQS is the pinnacle of electric luxury with an astounding 857 km range and Hyperscreen dashboard.', horsepower: 523, mileage: '857 km range', transmission: 'Automatic', seating_capacity: 5, year: 2024, color: 'High-Tech Silver' },
];

async function seed(pool) {
  const { rows } = await pool.query('SELECT COUNT(*) as count FROM vehicles');
  if (parseInt(rows[0].count) > 0) {
    console.log(`Database already has ${rows[0].count} vehicles, skipping seed`);
    return;
  }

  const sql = `INSERT INTO vehicles (id, brand, name, price, fuel_type, image_url, thumbnail_url, description, horsepower, mileage, transmission, seating_capacity, year, color)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const v of vehicles) {
      await client.query(sql, [
        uuidv4(), v.brand, v.name, v.price, v.fuel_type, v.image_url, v.thumbnail_url,
        v.description, v.horsepower, v.mileage, v.transmission, v.seating_capacity, v.year, v.color,
      ]);
    }
    await client.query('COMMIT');
    console.log(`Seeded ${vehicles.length} vehicles`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = seed;
