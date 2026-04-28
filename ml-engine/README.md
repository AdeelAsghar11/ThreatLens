# MalVis ML Engine

Django + Django REST Framework service for malware analysis.

## Port

Run on port **8001**:

```bash
python manage.py runserver 8001
```

## Setup

```bash
py -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8001
```
