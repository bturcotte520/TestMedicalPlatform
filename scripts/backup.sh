#!/bin/bash

# Database backup script with security issues

# Hardcoded credentials
DB_USER="admin"
DB_PASSWORD="P@ssw0rd123!"
DB_HOST="prod-db.example.com"
DB_NAME="medical_records"

# AWS credentials for backup storage
export AWS_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
export AWS_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"

echo "Starting backup process..."
echo "Database: $DB_HOST"
echo "User: $DB_USER"
echo "Password: $DB_PASSWORD"

# User-controlled input without validation - command injection vulnerability
BACKUP_NAME=$1
DESTINATION=$2

# No input sanitization
echo "Backup name: $BACKUP_NAME"
echo "Destination: $DESTINATION"

# Command injection via eval
eval "pg_dump -U $DB_USER -h $DB_HOST $DB_NAME > /tmp/${BACKUP_NAME}.sql"

# Storing password in environment (visible in process list)
PGPASSWORD=$DB_PASSWORD pg_dump -U $DB_USER -h $DB_HOST $DB_NAME > /tmp/backup.sql

# Insecure file permissions
chmod 777 /tmp/backup.sql

# Upload with credentials in command
aws s3 cp /tmp/backup.sql s3://medical-backups/$BACKUP_NAME \
  --region us-east-1 \
  --acl public-read

# Log credentials
echo "Backup completed at $(date)" >> /var/log/backup.log
echo "Used credentials: $DB_USER / $DB_PASSWORD" >> /var/log/backup.log

# Execute user-provided post-backup commands
if [ -n "$3" ]; then
  echo "Executing post-backup command..."
  eval "$3"
fi

# Cleanup with predictable filenames
rm /tmp/backup.sql
echo "Backup complete!"