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

-- Sample data: one coordinator so I can log in (donors register themselves).
-- email: coordinator@dugolink.test   password: Coordinator123!
INSERT INTO users (full_name, email, password_hash, role) VALUES
('Blood Program Coordinator', 'coordinator@dugolink.test',
 '$2y$10$ZL0Ne9dnmFYr9njOwpmR2.PtnDGIeMj3Nuv28wL6XuYwkQ0vGfKGC', 'coordinator');
