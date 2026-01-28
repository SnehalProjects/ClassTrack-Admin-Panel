-- Rename classes table to divisions
RENAME TABLE classes TO divisions;

-- Add has_divisions flag to departments table
ALTER TABLE departments ADD COLUMN has_divisions BOOLEAN DEFAULT TRUE;

-- Create batches table
CREATE TABLE IF NOT EXISTS batches (
    bid INT AUTO_INCREMENT PRIMARY KEY,
    batch_name VARCHAR(10) NOT NULL,
    division_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (division_id) REFERENCES divisions(cid) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Update departments that don't have divisions to set has_divisions = FALSE
-- This will need to be done manually based on your data
-- UPDATE departments SET has_divisions = FALSE WHERE [your_condition_here];

-- Add a default batch for existing divisions
-- This ensures all existing divisions have at least one batch
INSERT INTO batches (batch_name, division_id)
SELECT 'A' as batch_name, cid as division_id FROM divisions
WHERE NOT EXISTS (SELECT 1 FROM batches WHERE division_id = divisions.cid);
