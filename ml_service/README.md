# ML Service - Sentiment Analysis

This microservice handles AI-powered sentiment analysis for stock news and social media data.

## Setup (Phase 5)

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Run the service:
```bash
python app.py
```

## Endpoints

- `GET /` - Health check
- `POST /analyze` - Analyze sentiment of text

## Implementation Status

- ⏳ Phase 5: Full implementation with Hugging Face models

