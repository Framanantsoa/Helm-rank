INSERT INTO genders (gender_name) VALUES 
('Man'), ('Woman');

INSERT INTO categories (category_name) VALUES
('Mini'), ('Standard'), ('Maxi');

INSERT INTO points (point_value) VALUES
(15), (10), (8), (5), (2);

INSERT INTO ports (port_name, image_url) VALUES
('Port Louis (Mauritius)', '/ports/1-port-louis.webp'),
('Grand Baie (Mauritius)', '/ports/1-grand-baie.webp'),
('Victoria (Seychelles)', '/ports/2-victoria.webp'),
('Eden Island (Seychelles)', '/ports/2-eden-island.webp'),
('Le Port (Reunion)', '/ports/3-le-port.webp'),
('Saint-Gilles (Reunion)', '/ports/3-saint-gilles.webp');

INSERT INTO port_distances (port_a_id, port_b_id, distance_nm) VALUES
(1, 2, 11.50),
(1, 3, 942.00),
(1, 4, 941.00),
(1, 5, 124.00),
(1, 6, 132.50),
(2, 3, 931.00),
(2, 4, 930.00),
(2, 5, 135.00),
(2, 6, 143.50),
(3, 4, 2.20),
(3, 5, 948.00),
(3, 6, 953.00),
(4, 5, 947.00),
(4, 6, 952.00),
(5, 6, 11.00);
