-- DugoLink: Blood Donor Registry
-- Developer: Via Mae Cabactulan (BSIT-3D)
-- Tables and sample data. The server imports this file into my database.

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('donor','coordinator') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE donors (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  blood_type     VARCHAR(3) NOT NULL,
  barangay       VARCHAR(100) NOT NULL,
  contact_number VARCHAR(20) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE donations (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  donor_id      INT NOT NULL,
  donation_date DATE NOT NULL,
  FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE blood_requests (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  patient_name VARCHAR(100) NOT NULL,
  blood_type   VARCHAR(3) NOT NULL,
  barangay     VARCHAR(100) NOT NULL,
  status       ENUM('open','closed') NOT NULL DEFAULT 'open'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE responses (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  donor_id   INT NOT NULL,
  FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (donor_id)   REFERENCES donors(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sample data (the login page shows these test accounts).
-- Coordinator: coordinator@dugolink.test / Coordinator123!
-- Donors:      donor1@dugolink.test, donor2@dugolink.test, donor3@dugolink.test / Donor123!
INSERT INTO users (full_name, email, password_hash, role) VALUES
('Blood Program Coordinator', 'coordinator@dugolink.test', '$2y$10$cttTsBNyYJwX5eWkthJy7OiJWXrygVnQQPUCcblKwkLHwn4Iw3R/G', 'coordinator'),
('Maria Santos',  'donor1@dugolink.test', '$2y$10$A2AKxgjyhJnOk.Ub3Nn36.3T/6SfVM8ZmXnKgAWdYhP9EdNuN4B9S', 'donor'),
('Juan Dela Cruz', 'donor2@dugolink.test', '$2y$10$A2AKxgjyhJnOk.Ub3Nn36.3T/6SfVM8ZmXnKgAWdYhP9EdNuN4B9S', 'donor'),
('Ana Reyes',     'donor3@dugolink.test', '$2y$10$A2AKxgjyhJnOk.Ub3Nn36.3T/6SfVM8ZmXnKgAWdYhP9EdNuN4B9S', 'donor');

INSERT INTO donors (user_id, blood_type, barangay, contact_number) VALUES
(2, 'O+', 'Poblacion',  '09171110001'),
(3, 'A+', 'San Isidro', '09171110002'),
(4, 'O+', 'Mabini',     '09171110003');

-- Maria donated recently (not eligible yet), Juan donated long ago (eligible), Ana never donated (eligible).
INSERT INTO donations (donor_id, donation_date) VALUES
(1, '2026-11-20'),
(2, '2026-02-10'),
(2, '2026-06-01');

INSERT INTO blood_requests (patient_name, blood_type, barangay, status) VALUES
('Pedro Mendoza', 'O+', 'Poblacion',  'open'),
('Lita Ramos',    'A+', 'San Isidro', 'open'),
('Carlo Bautista','B+', 'Mabini',     'closed');

INSERT INTO responses (request_id, donor_id) VALUES
(1, 1),
(2, 2);
