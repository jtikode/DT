@echo off
cd /d "C:\Users\Jay\Downloads\clinic-payment-tracker"
echo ==== %date% %time% ==== >> backups\backup-log.txt
call npx tsx scripts\backup.ts >> backups\backup-log.txt 2>&1
echo. >> backups\backup-log.txt
