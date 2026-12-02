-- ==============================================================================
-- SKYWINGS FLIGHT RESERVATION & FLEET MANAGEMENT SYSTEM
-- COMBINED DBMS + FULL STACK PROJECT (SQL DEMONSTRATION SUITE)
-- ==============================================================================
-- Database Engine : SQLite3 (db.sqlite3)
-- Target Tool     : DB Browser for SQLite / SQLite3 CLI
-- Normalization   : 1NF, 2NF, 3NF fully compliant
-- Total Queries   : 12 Distinct Queries Covering the Entire Syllabus
-- ==============================================================================


-- ==============================================================================
-- QUERY 1: BASIC SELECT WITH COLUMN ALIASES & ARITHMETIC EXPRESSION
-- Concept: SELECT, Column Aliasing (AS), Arithmetic Operations, LIMIT
-- Purpose: Retrieve flight fares in base INR and compute price inclusive of 12% GST
-- ==============================================================================
SELECT 
    flight_number AS Flight_Code,
    aircraft_model AS Aircraft,
    base_price AS Base_Fare_INR,
    ROUND(base_price * 1.12, 2) AS Fare_With_12Pct_GST
FROM flights_flight
LIMIT 5;


-- ==============================================================================
-- QUERY 2: WHERE CLAUSE WITH LOGICAL OPERATORS (AND, BETWEEN, EQUALS)
-- Concept: WHERE, BETWEEN ... AND ..., Logical Conjunctions
-- Purpose: Filter active short-to-medium haul domestic flights within a budget bracket
-- ==============================================================================
SELECT 
    flight_number,
    base_price,
    duration_minutes,
    total_seats
FROM flights_flight
WHERE base_price BETWEEN 4000 AND 12000
  AND duration_minutes < 240
  AND is_active = 1
ORDER BY base_price ASC;


-- ==============================================================================
-- QUERY 3: ORDER BY & DISTINCT
-- Concept: DISTINCT, ORDER BY Multiple Columns, DESC/ASC sorting
-- Purpose: List unique airline carriers and their alliances ordered by passenger rating
-- ==============================================================================
SELECT DISTINCT 
    a.name AS Airline_Name,
    a.alliance AS Alliance,
    a.rating AS Customer_Rating
FROM flights_airline a
JOIN flights_flight f ON a.id = f.airline_id
ORDER BY a.rating DESC, a.name ASC;


-- ==============================================================================
-- QUERY 4: AGGREGATE FUNCTIONS (COUNT, SUM, AVG, MIN, MAX)
-- Concept: COUNT, MIN, MAX, AVG, ROUND
-- Purpose: Compute key statistical metrics across the entire active scheduled fleet
-- ==============================================================================
SELECT 
    COUNT(*) AS Total_Scheduled_Flights,
    MIN(base_price) AS Lowest_Fare_INR,
    MAX(base_price) AS Highest_Fare_INR,
    ROUND(AVG(base_price), 2) AS Average_Fare_INR,
    ROUND(AVG(duration_minutes), 1) AS Average_Duration_Mins
FROM flights_flight
WHERE is_active = 1;


-- ==============================================================================
-- QUERY 5: GROUP BY WITH AGGREGATION
-- Concept: GROUP BY, COUNT, AVG, Table Alias
-- Purpose: Summarize the total flight capacity and average ticket fare per airline carrier
-- ==============================================================================
SELECT 
    a.name AS Airline_Name,
    a.code AS Airline_Code,
    COUNT(f.id) AS Number_Of_Flights,
    ROUND(AVG(f.base_price), 2) AS Avg_Base_Price
FROM flights_airline a
LEFT JOIN flights_flight f ON a.id = f.airline_id
GROUP BY a.id, a.name, a.code
ORDER BY Number_Of_Flights DESC;


-- ==============================================================================
-- QUERY 6: HAVING CLAUSE (FILTERING AGGREGATED GROUPS)
-- Concept: GROUP BY, HAVING, Aggregate Filtering
-- Purpose: Identify airline partners operating flights with an average fare exceeding ₹6,000
-- ==============================================================================
SELECT 
    a.name AS Airline_Name,
    COUNT(f.id) AS Flight_Count,
    ROUND(AVG(f.base_price), 2) AS Average_Fare
FROM flights_airline a
JOIN flights_flight f ON a.id = f.airline_id
GROUP BY a.id, a.name
HAVING COUNT(f.id) >= 1 AND AVG(f.base_price) > 6000
ORDER BY Average_Fare DESC;


-- ==============================================================================
-- QUERY 7: INNER JOIN ACROSS MULTIPLE RELATED TABLES
-- Concept: INNER JOIN, Foreign Key Navigation, String Concatenation (||)
-- Purpose: Compile comprehensive flight timetable including Airline and Airport details
-- ==============================================================================
SELECT 
    f.flight_number AS Flight_No,
    al.name AS Airline,
    orig.city || ' (' || orig.code || ')' AS Departure_Airport,
    dest.city || ' (' || dest.code || ')' AS Arrival_Airport,
    f.departure_time AS Dep_Time,
    f.arrival_time AS Arr_Time,
    f.base_price AS Price_INR
FROM flights_flight f
INNER JOIN flights_airline al ON f.airline_id = al.id
INNER JOIN flights_airport orig ON f.origin_id = orig.id
INNER JOIN flights_airport dest ON f.destination_id = dest.id
ORDER BY f.flight_number ASC
LIMIT 6;


-- ==============================================================================
-- QUERY 8: JOIN ACROSS 3 TABLES (MANY-TO-MANY JUNCTION TRAVERSAL)
-- Concept: 3-Table INNER JOIN via Junction Table (Booking -> BookingPassenger -> Passenger)
-- Purpose: Extract passenger manifests with seat numbers and meal preferences per reservation PNR
-- ==============================================================================
SELECT 
    b.pnr AS Booking_PNR,
    p.first_name || ' ' || p.last_name AS Passenger_Name,
    p.passport_number AS Passport_No,
    bp.seat_number AS Seat,
    bp.seat_type AS Seat_Type,
    bp.meal_preference AS Inflight_Meal,
    b.travel_date AS Travel_Date,
    b.status AS Booking_Status
FROM flights_booking b
INNER JOIN flights_booking_passenger bp ON b.id = bp.booking_id
INNER JOIN flights_passenger p ON bp.passenger_id = p.id
ORDER BY b.travel_date ASC, b.pnr ASC;


-- ==============================================================================
-- QUERY 9: LEFT OUTER JOIN (IDENTIFYING UNMATCHED / NULL ROWS)
-- Concept: LEFT JOIN, Identifying zero-count relationships, IS NULL / COUNT = 0
-- Purpose: Find registered airports that currently have no outbound flights scheduled
-- ==============================================================================
SELECT 
    ap.code AS Airport_Code,
    ap.name AS Airport_Name,
    ap.city AS City,
    ap.country AS Country,
    COUNT(f.id) AS Departures_Scheduled
FROM flights_airport ap
LEFT JOIN flights_flight f ON ap.id = f.origin_id
GROUP BY ap.id, ap.code, ap.name, ap.city, ap.country
HAVING COUNT(f.id) = 0
ORDER BY ap.city ASC;


-- ==============================================================================
-- QUERY 10: SUBQUERY IN WHERE CLAUSE (SCALAR SUBQUERY)
-- Concept: Subquery, Relational comparison with aggregate result
-- Purpose: Identify long-haul premium flights priced higher than the fleet average
-- ==============================================================================
SELECT 
    flight_number,
    aircraft_model,
    base_price,
    (SELECT ROUND(AVG(base_price), 2) FROM flights_flight) AS Fleet_Average_Price,
    ROUND(base_price - (SELECT AVG(base_price) FROM flights_flight), 2) AS Premium_Over_Average
FROM flights_flight
WHERE base_price > (SELECT AVG(base_price) FROM flights_flight)
ORDER BY base_price DESC;


-- ==============================================================================
-- QUERY 11: INSERT STATEMENT (DML OPERATION)
-- Concept: INSERT INTO ... VALUES (...)
-- Purpose: Insert a new promotional discount campaign code into flights_promocode
-- ==============================================================================
INSERT INTO flights_promocode (
    code,
    discount_type,
    discount_value,
    min_spend,
    max_discount,
    is_active,
    description
) VALUES (
    'SUMMER2026',
    'percentage',
    20.00,
    6000.00,
    1800.00,
    1,
    'SkyWings Summer Getaway: 20% Off bookings over Rs. 6000'
);


-- ==============================================================================
-- QUERY 12: UPDATE & DELETE STATEMENTS (DML MODIFICATION & PURGE)
-- Concept: UPDATE ... SET ... WHERE ..., DELETE FROM ... WHERE ...
-- Purpose: Update seat configuration and base price for aircraft refit, then purge promo code
-- ==============================================================================
-- Part 1: Update fare and passenger capacity
UPDATE flights_flight
SET base_price = base_price + 200,
    total_seats = 186
WHERE flight_number = '6E-205';

-- Part 2: Purge promotional campaign code
DELETE FROM flights_promocode
WHERE code = 'SUMMER2026';
