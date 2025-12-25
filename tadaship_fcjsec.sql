-- FCJ Security Blog Database Schema
-- Import this file into phpMyAdmin for tadaship_fcjsec database

CREATE TABLE IF NOT EXISTS `Users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `fullname` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `company` varchar(255),
  `interest` varchar(255),
  `isAdmin` tinyint(1) DEFAULT 0,
  `registeredAt` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Submissions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `userId` int(11) NOT NULL,
  `category` varchar(50) NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` longtext NOT NULL,
  `link` varchar(500),
  `documentPath` varchar(500),
  `imagePath` varchar(500),
  `status` varchar(20) DEFAULT 'pending',
  `submittedAt` datetime DEFAULT CURRENT_TIMESTAMP,
  `approvedAt` datetime,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `Submissions_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `Users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Mentors` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `fullname` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `company` varchar(255),
  `email` varchar(255),
  `expertise` longtext,
  `createdAt` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default mentor
INSERT INTO `Mentors` (`fullname`, `title`, `company`, `email`, `expertise`) VALUES
('Taiki Dang', 'Solutions Architect - Cloud & Cyber Security Evangelist', 'Amazon Web Services (AWS)', 'taiki.dang@aws.com', 'AWS Cloud Solutions Architecture • Cloud Migration • Cloud Operations • Cybersecurity • Penetration Testing • DevSecOps • Program Management (PMP) • Technical Training & Mentorship');
