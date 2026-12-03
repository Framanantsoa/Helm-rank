CREATE TABLE genders(
    gender_id INT AUTO_INCREMENT,
    gender_name VARCHAR(40) NOT NULL,
    primary key(gender_id)
);

CREATE TABLE ports (
    port_id INT AUTO_INCREMENT,
    port_name VARCHAR(50) NOT null,
    primary key(port_id)
);

CREATE TABLE port_distances (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    port_a_id INT NOT NULL,
    port_b_id INT NOT NULL,
    distance_nm DECIMAL(7, 2) NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    CONSTRAINT uq_port_distances_pair UNIQUE (port_a_id, port_b_id),
    CONSTRAINT chk_port_distances_order CHECK (port_a_id < port_b_id),
    FOREIGN KEY (port_a_id) REFERENCES ports(port_id),
    FOREIGN KEY (port_b_id) REFERENCES ports(port_id)
);

CREATE TABLE clubs (
    club_id INT AUTO_INCREMENT,
    club_name VARCHAR(80) NOT NULL,
    PRIMARY KEY (club_id)
);

CREATE TABLE stages (
    stage_id INT AUTO_INCREMENT,
    stage_name VARCHAR(50) not null,
    stage_date DATE not null,
    stage_time TIME not null,
    starting_port INT Not null,
    finishing_port INT not null,
    primary key(stage_id),
    UNIQUE(stage_date, stage_time),
    FOREIGN KEY(starting_port) references ports(port_id),
    FOREIGN KEY(finishing_port) references ports(port_id)
);

CREATE TABLE skippers (
    skipper_id INT AUTO_INCREMENT,
    skipper_name VARCHAR(70) NOT NULL,
    birthday date NOT NULL,
    gender_id INT NOT NULL,
    club_id INT NULL,
    primary key(skipper_id),
    FOREIGN KEY(gender_id) references genders(gender_id),
    FOREIGN KEY (club_id) REFERENCES clubs(club_id)
);

CREATE TABLE sponsors(
    sponsor_id INT AUTO_INCREMENT,
    sponsor_name VARCHAR(70) NOT NULL,
    gender_id INT NOT NULL,
    primary key(sponsor_id),
    FOREIGN KEY(gender_id) references genders(gender_id)
);

CREATE TABLE equipages(
    equipage_id INT AUTO_INCREMENT,
    equipage_name VARCHAR(50) NOT NULL,
    skipper_id INT NOT NULL,
    primary key(equipage_id),
    FOREIGN KEY(skipper_id) references skippers(skipper_id)
);

CREATE TABLE categories(
    category_id INT AUTO_INCREMENT,
    category_name VARCHAR(40) NOT NULL,
    PRIMARY KEY(category_id)
);

CREATE TABLE ships(
    ship_id INT AUTO_INCREMENT,
    ship_name VARCHAR(50) NOT NULL,
    ship_size DECIMAL(15, 2) NOT NULL,
    category_id INT NOT NULL,
    equipage_id INT NOT NULL,
    PRIMARY KEY(ship_id),
    FOREIGN KEY(category_id) references categories(category_id),
    FOREIGN KEY(equipage_id) references equipages(equipage_id)
);

CREATE TABLE ship_sponsors(
    ship_sponsor_id INT AUTO_INCREMENT,
    ship_id INT NOT NULL,
    sponsor_id INT,
    spent_money DECIMAL(18, 2),
    PRIMARY KEY(ship_sponsor_id),
    FOREIGN KEY(ship_id) references ships(ship_id),
    FOREIGN KEY(sponsor_id) references sponsors(sponsor_id)
);

CREATE TABLE equip_members(
    equip_member_id INT AUTO_INCREMENT,
    equip_member_name VARCHAR(70) NOT NULL,
    equip_member_birthday date,
    gender_id INT NOT NULL,
    equipage_id INT NOT NULL,
    PRIMARY KEY(equip_member_id),
    FOREIGN KEY(gender_id) references genders(gender_id),
    FOREIGN KEY(equipage_id) references equipages(equipage_id)
);

CREATE TABLE points(
    point_id INT AUTO_INCREMENT,
    point_value INT,
    PRIMARY KEY(point_id)
);

CREATE TABLE rankings(
    ranking_id INT AUTO_INCREMENT,
    stage_id INT NOT NULL,
    ship_id INT NOT NULL,
    finish_position INT NULL,
    point_id INT NULL,
    PRIMARY KEY(ranking_id),
    UNIQUE (stage_id, ship_id),
    FOREIGN KEY(stage_id) references stages(stage_id),
    FOREIGN KEY(ship_id) references ships(ship_id),
    FOREIGN KEY (point_id) REFERENCES points(point_id)
);


-- ALTERS
ALTER TABLE stages ADD COLUMN stage_type ENUM('Heat', 'Semifinal', 'Final') NOT NULL DEFAULT 'Heat';

ALTER TABLE rankings ADD COLUMN race_status ENUM('FINISHED', 'DNF', 'DNS', 'DSQ') NOT NULL DEFAULT 'FINISHED';

ALTER TABLE ports ADD COLUMN image_url VARCHAR(255) NULL;

ALTER TABLE stages
  ADD COLUMN created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  ADD COLUMN deleted_at DATETIME(3) NULL;

ALTER TABLE stages
  DROP INDEX stage_date,
  DROP COLUMN stage_date,
  DROP COLUMN stage_time,
  ADD COLUMN scheduled_at DATETIME(3) NOT NULL AFTER stage_name,
  ADD COLUMN timezone_offset VARCHAR(6) NOT NULL DEFAULT '+00:00' AFTER scheduled_at,
  ADD UNIQUE KEY uq_stages_scheduled_at (scheduled_at);


-- INDEXES
CREATE INDEX idx_stages_deleted_at ON stages (deleted_at);


-- VIEWS
CREATE OR REPLACE VIEW v_stages AS
SELECT
  s.stage_id,
  s.stage_name,
  s.scheduled_at,
  s.timezone_offset,
  s.stage_type,
  s.created_at,
  s.updated_at,
  s.deleted_at,
  sp.port_id AS starting_port_id,
  sp.port_name AS starting_port,
  fp.port_id AS finishing_port_id,
  fp.port_name AS finishing_port,
  COALESCE(pd.distance_nm, 0) AS distance_nm
FROM stages s
JOIN ports sp ON sp.port_id = s.starting_port
JOIN ports fp ON fp.port_id = s.finishing_port
LEFT JOIN port_distances pd
  ON pd.port_a_id = LEAST(s.starting_port, s.finishing_port)
  AND pd.port_b_id = GREATEST(s.starting_port, s.finishing_port);


CREATE OR REPLACE VIEW v_rankings AS
SELECT
  r.ranking_id,
  r.stage_id,
  r.ship_id,
  r.finish_position,
  r.race_status,
  r.point_id,
  COALESCE(p.point_value, 0) AS point_value
FROM rankings r
LEFT JOIN points p ON p.point_id = r.point_id;
