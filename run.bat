@echo off
rem Starts the demo site on http://localhost:8080 (also saves chatbot enquiries to data\leads.jsonl)
cd /d "%~dp0"
start "" http://localhost:8080
python server.py
