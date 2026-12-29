-- Made-up seed data. Pharmacies, prices and phone numbers are not real.
-- Expiry dates count from the day you run this file.

-- Insert 5 pharmacies
INSERT INTO pharmacies (id, name, address, city, lat, lng, phone, hours, is_24h, rating) VALUES
('a1111111-1111-1111-1111-111111111111', 'MediPlus Pharmacy', 'Block 4, Gulshan-e-Iqbal', 'Karachi', 24.9268, 67.1173, '021-00000001', '8am-11pm', false, 4.7),
('a2222222-2222-2222-2222-222222222222', 'City Care Pharmacy', 'Main Boulevard, DHA Phase 5', 'Karachi', 24.8192, 67.0774, '021-00000002', '24 Hours', true, 4.8),
('a3333333-3333-3333-3333-333333333333', 'Health First', 'F-7 Markaz', 'Islamabad', 33.7215, 73.0533, '021-00000003', '9am-10pm', false, 4.5),
('a4444444-4444-4444-4444-444444444444', 'Al-Shifa Pharmacy', 'Gulberg III', 'Lahore', 31.5120, 74.3587, '021-00000004', '8am-midnight', false, 4.6),
('a5555555-5555-5555-5555-555555555555', 'Doctors Pharmacy', 'Saddar', 'Rawalpindi', 33.5973, 73.0479, '021-00000005', '9am-9pm', false, 4.2)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  city = EXCLUDED.city,
  lat = EXCLUDED.lat,
  lng = EXCLUDED.lng,
  phone = EXCLUDED.phone,
  hours = EXCLUDED.hours,
  is_24h = EXCLUDED.is_24h,
  rating = EXCLUDED.rating;

-- Insert 15 Medicines with strength, form, and symptoms
INSERT INTO medicines (id, name, generic_name, category, strength, form, symptoms) VALUES
('b0101010-1010-1010-1010-101010101010', 'Paracetamol', 'paracetamol', 'Analgesic', '500mg', 'Tablet', ARRAY['fever', 'headache', 'pain', 'body ache', 'bukhar', 'sir dard']),
('b0202020-2020-2020-2020-202020202020', 'Panadol', 'paracetamol', 'Analgesic', '500mg', 'Tablet', ARRAY['fever', 'headache', 'pain', 'cold', 'bukhar', 'sir dard']),
('b0303030-3030-3030-3030-303030303030', 'Brufen', 'ibuprofen', 'Anti-inflammatory', '400mg', 'Tablet', ARRAY['pain', 'fever', 'inflammation', 'jism dard', 'bukhar']),
('b0404040-4040-4040-4040-404040404040', 'Amoxil', 'amoxicillin', 'Antibiotic', '500mg', 'Capsule', ARRAY['infection', 'throat', 'ear infection', 'gala kharab']),
('b0505050-5050-5050-5050-505050505050', 'Augmentin', 'amoxicillin-clavulanate', 'Antibiotic', '625mg', 'Tablet', ARRAY['infection', 'chest infection', 'sinusitis', 'khansi', 'gala kharab']),
('b0606060-6060-6060-6060-606060606060', 'ORS', 'oral rehydration salts', 'Electrolytes', '21.8g', 'Sachet', ARRAY['dehydration', 'diarrhoea', 'vomiting', 'loose motions', 'haiza']),
('b0707070-7070-7070-7070-707070707070', 'Ventolin', 'salbutamol', 'Bronchodilator', '100mcg', 'Inhaler', ARRAY['asthma', 'breathlessness', 'wheeze', 'dama', 'saans ki takleef']),
('b0808080-8080-8080-8080-808080808080', 'Flagyl', 'metronidazole', 'Antiprotozoal', '400mg', 'Tablet', ARRAY['stomach infection', 'diarrhoea', 'loose motions', 'pait kharab']),
('b0909090-9090-9090-9090-909090909090', 'Omeprazole', 'omeprazole', 'Antacid', '20mg', 'Capsule', ARRAY['acidity', 'heartburn', 'ulcer', 'stomach', 'seene ki jalan', 'gas']),
('b1010101-0101-0101-0101-010101010101', 'Zinat', 'cefuroxime', 'Antibiotic', '250mg', 'Tablet', ARRAY['infection', 'urinary infection', 'UTI', 'throat']),
('b1111111-1111-1111-1111-111111111111', 'Allegra', 'fexofenadine', 'Antihistamine', '120mg', 'Tablet', ARRAY['allergy', 'sneezing', 'runny nose', 'khurish', 'nazla']),
('b1212121-2121-2121-2121-212121212121', 'Brufen Syrup', 'ibuprofen', 'Analgesic', '100mg/5ml', 'Syrup', ARRAY['fever', 'pain', 'teething', 'children', 'bukhar', 'bachon ka dard']),
('b1313131-3131-3131-3131-313131313131', 'Disprin', 'aspirin', 'Analgesic', '300mg', 'Tablet', ARRAY['headache', 'pain', 'migraine', 'cardiac', 'sir dard', 'khoon patla']),
('b1414141-4141-4141-4141-414131313131', 'Vitamin C', 'ascorbic acid', 'Supplement', '500mg', 'Tablet', ARRAY['immunity', 'cold', 'flu', 'weakness', 'nazla zukaam']),
('b1515151-5151-5151-5151-515151515151', 'Glycomet', 'metformin', 'Antidiabetic', '500mg', 'Tablet', ARRAY['diabetes', 'sugar', 'blood sugar', 'diabetic'])
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  generic_name = EXCLUDED.generic_name,
  category = EXCLUDED.category,
  strength = EXCLUDED.strength,
  form = EXCLUDED.form,
  symptoms = EXCLUDED.symptoms;

-- Insert stock records for pharmacies
INSERT INTO stock (pharmacy_id, medicine_id, price, quantity, expiry_date, batch_number, low_stock_threshold, sold) VALUES
-- Pharmacy 1 (MediPlus Gulshan)
('a1111111-1111-1111-1111-111111111111', 'b0101010-1010-1010-1010-101010101010', 35, 120, current_date + 379, 'BATCH-2024-001', 15, 34),
('a1111111-1111-1111-1111-111111111111', 'b0202020-2020-2020-2020-202020202020', 50, 180, current_date + 455, 'BATCH-2024-002', 20, 48),
('a1111111-1111-1111-1111-111111111111', 'b0303030-3030-3030-3030-303030303030', 120, 8, current_date + 122, 'BATCH-2024-003', 10, 22),
('a1111111-1111-1111-1111-111111111111', 'b0606060-6060-6060-6060-606060606060', 25, 200, current_date + 333, 'BATCH-2024-004', 30, 80),
('a1111111-1111-1111-1111-111111111111', 'b0909090-9090-9090-9090-909090909090', 220, 45, current_date + 410, 'BATCH-2024-005', 10, 15),

-- Pharmacy 2 (City Care DHA)
('a2222222-2222-2222-2222-222222222222', 'b0202020-2020-2020-2020-202020202020', 55, 300, current_date + 517, 'BATCH-C501', 20, 75),
('a2222222-2222-2222-2222-222222222222', 'b0404040-4040-4040-4040-404040404040', 180, 5, current_date + 45, 'BATCH-C502', 15, 12),
('a2222222-2222-2222-2222-222222222222', 'b0505050-5050-5050-5050-505050505050', 320, 40, current_date + 476, 'BATCH-C503', 10, 8),
('a2222222-2222-2222-2222-222222222222', 'b0808080-8080-8080-8080-808080808080', 65, 110, current_date + 334, 'BATCH-C504', 15, 20),
('a2222222-2222-2222-2222-222222222222', 'b1414141-4141-4141-4141-414131313131', 15, 500, current_date + 121, 'BATCH-C505', 50, 140),

-- Pharmacy 3 (Health First F-7)
('a3333333-3333-3333-3333-333333333333', 'b0202020-2020-2020-2020-202020202020', 50, 150, current_date + 471, 'BATCH-H701', 20, 25),
('a3333333-3333-3333-3333-333333333333', 'b0303030-3030-3030-3030-303030303030', 110, 60, current_date + 365, 'BATCH-H702', 10, 18),
('a3333333-3333-3333-3333-333333333333', 'b0707070-7070-7070-7070-707070707070', 310, 6, current_date + 70, 'BATCH-H703', 8, 14),
('a3333333-3333-3333-3333-333333333333', 'b1313131-3131-3131-3131-313131313131', 20, 250, current_date + 396, 'BATCH-H704', 30, 95),

-- Pharmacy 4 (Al-Shifa Gulberg)
('a4444444-4444-4444-4444-444444444444', 'b0202020-2020-2020-2020-202020202020', 48, 220, current_date + 487, 'BATCH-A301', 20, 50),
('a4444444-4444-4444-4444-444444444444', 'b0404040-4040-4040-4040-404040404040', 170, 70, current_date + 358, 'BATCH-A302', 15, 20),
('a4444444-4444-4444-4444-444444444444', 'b0909090-9090-9090-9090-909090909090', 215, 12, current_date + 302, 'BATCH-A303', 10, 32),
('a4444444-4444-4444-4444-444444444444', 'b1111111-1111-1111-1111-111111111111', 90, 80, current_date + 471, 'BATCH-A304', 10, 15),

-- Pharmacy 5 (Doctors Pharmacy Saddar)
('a5555555-5555-5555-5555-555555555555', 'b0101010-1010-1010-1010-101010101010', 36, 95, current_date + 343, 'BATCH-D801', 15, 18),
('a5555555-5555-5555-5555-555555555555', 'b0202020-2020-2020-2020-202020202020', 52, 100, current_date + 396, 'BATCH-D802', 20, 24),
('a5555555-5555-5555-5555-555555555555', 'b1212121-2121-2121-2121-212121212121', 88, 4, current_date + 92, 'BATCH-D803', 10, 15),
('a5555555-5555-5555-5555-555555555555', 'b1515151-5151-5151-5151-515151515151', 170, 50, current_date + 440, 'BATCH-D804', 8, 12)
ON CONFLICT (pharmacy_id, medicine_id) DO UPDATE SET
  price = EXCLUDED.price,
  quantity = EXCLUDED.quantity,
  expiry_date = EXCLUDED.expiry_date,
  batch_number = EXCLUDED.batch_number,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  sold = EXCLUDED.sold;
