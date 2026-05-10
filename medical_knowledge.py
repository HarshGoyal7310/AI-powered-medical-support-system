# Medical Knowledge Base for AI Assistant
# Comprehensive symptom, treatment, and drug information for Indian healthcare context

import re

SYMPTOM_DATABASE = {
    'fever': {
        'severity_scale': 'temperature in Fahrenheit',
        'causes': [
            'Common cold (most common, viral)',
            'Influenza (flu)',
            'COVID-19',
            'Bacterial infection (UTI, ear infection)',
            'Dengue fever',
            'Malaria',
            'Typhoid',
            'Food poisoning'
        ],
        'immediate_actions': [
            'Stay hydrated - drink water, ORS, or electrolyte solution',
            'Rest as much as possible',
            'Use light clothing and keep room cool',
            'Take paracetamol (500mg every 4-6 hours) or ibuprofen (400mg every 6-8 hours)',
            'Monitor temperature regularly'
        ],
        'home_remedies': [
            'Ginger and honey tea - anti-inflammatory',
            'Warm water with turmeric and honey',
            'Chicken soup or vegetable broth',
            'Basil (tulsi) leaves - traditional immunity booster',
            'Coconut water - natural electrolytes'
        ],
        'red_flags': [
            'Temperature above 104°F (40°C)',
            'Fever lasting more than 5 days',
            'Severe headache with stiff neck',
            'Difficulty breathing',
            'Confusion or altered consciousness',
            'Severe abdominal pain'
        ],
        'when_to_see_doctor': 'If fever > 103°F, lasts > 3 days, or has severe symptoms',
        'recommended_specialists': ['General Physician', 'Infectious Disease Specialist'],
        'common_medicines': {
            'paracetamol': '500mg, 3-4 times daily',
            'ibuprofen': '400mg, every 6-8 hours',
            'aspirin': 'Not recommended for children'
        }
    },
    'cough': {
        'causes': [
            'Common cold (viral)',
            'Allergies',
            'Asthma',
            'Bronchitis',
            'Pneumonia',
            'Tuberculosis',
            'GERD (acid reflux)',
            'Dry air/Environmental pollution'
        ],
        'immediate_actions': [
            'Drink warm water frequently',
            'Use honey to soothe throat (1 spoon, 3 times daily)',
            'Avoid cold food and drinks',
            'Gargle with warm salt water',
            'Maintain humidity in room'
        ],
        'home_remedies': [
            'Ginger-turmeric milk - anti-inflammatory',
            'Honey with lemon - soothes throat',
            'Thyme tea - helps clear airways',
            'Steam inhalation with eucalyptus oil',
            'Tulsi (holy basil) tea'
        ],
        'red_flags': [
            'Cough lasting more than 2 weeks',
            'Coughing up blood',
            'Severe chest pain while coughing',
            'High fever (>102°F) with cough',
            'Shortness of breath'
        ],
        'when_to_see_doctor': 'If productive cough > 1 week or with fever > 2 days',
        'recommended_specialists': ['General Physician', 'Pulmonologist', 'ENT Specialist']
    },
    'headache': {
        'causes': [
            'Tension headache (most common)',
            'Migraine',
            'Dehydration',
            'Eye strain',
            'Sinus infection',
            'High blood pressure',
            'Fever/infection',
            'Stress and anxiety'
        ],
        'immediate_actions': [
            'Drink water - dehydration is common cause',
            'Rest in dark, quiet room',
            'Apply cold/warm compress to head',
            'Take paracetamol (500mg) or ibuprofen (400mg)',
            'Do neck and shoulder stretches'
        ],
        'home_remedies': [
            'Ginger tea - reduces inflammation',
            'Peppermint oil massage on temples',
            'Cold water compress on forehead',
            'Turmeric milk - anti-inflammatory',
            'Rest with eyes closed'
        ],
        'red_flags': [
            'Sudden severe "thunderclap" headache',
            'Headache with stiff neck',
            'Vision changes or confusion',
            'High fever (>103°F) with headache',
            'Headache after head trauma'
        ],
        'when_to_see_doctor': 'If severe, with neurological symptoms, or > 1 week',
        'recommended_specialists': ['General Physician', 'Neurologist']
    },
    'stomach pain': {
        'causes': [
            'Indigestion (food too spicy/heavy)',
            'Gastritis (inflammation)',
            'IBS (Irritable Bowel Syndrome)',
            'Food poisoning',
            'Appendicitis',
            'Ulcers',
            'Constipation',
            'Stress-related'
        ],
        'immediate_actions': [
            'Rest in comfortable position',
            'Avoid solid food for 2-4 hours',
            'Drink warm water with lemon',
            'Take antacid tablet (Gelusil/Digene)',
            'Apply heat pad to stomach'
        ],
        'home_remedies': [
            'Ginger-cumin water - aids digestion',
            'Fennel (saunf) water - soothes stomach',
            'Plain rice and yogurt diet',
            'Turmeric and honey - anti-inflammatory',
            'Mint tea - aids digestion'
        ],
        'red_flags': [
            'Severe pain that is constant',
            'Pain after trauma/accident',
            'Vomiting blood or black material',
            'Fever >101°F with severe pain',
            'Unable to pass stools for 3+ days with pain'
        ],
        'when_to_see_doctor': 'If pain > 2 hours, severe, or with vomiting/fever',
        'recommended_specialists': ['General Physician', 'Gastroenterologist']
    },
    'cold/sore throat': {
        'causes': [
            'Viral infection (common)',
            'Bacterial infection (strep)',
            'Allergies',
            'Dry air',
            'Smoking exposure',
            'Acid reflux'
        ],
        'immediate_actions': [
            'Drink warm liquids (tea, soup)',
            'Gargle with salt water (½ tsp salt in warm water)',
            'Suck on lozenges or honey',
            'Avoid talking excessively',
            'Use humidifier'
        ],
        'home_remedies': [
            'Honey with lemon water - soothes throat',
            'Ginger tea with honey',
            'Turmeric milk - antibacterial',
            'Tulsi (holy basil) tea',
            'Chicken soup'
        ],
        'red_flags': [
            'Difficulty swallowing saliva',
            'Fever >102°F',
            'Pus on tonsils (white/yellow spots)',
            'Swollen lymph nodes with inability to eat',
            'Breathing difficulty'
        ],
        'when_to_see_doctor': 'If severe pain, high fever, or pus on tonsils',
        'recommended_specialists': ['General Physician', 'ENT Specialist']
    },
    'dizziness': {
        'causes': [
            'Low blood pressure',
            'Dehydration',
            'Low blood sugar',
            'Anemia',
            'Inner ear problems (vertigo)',
            'Anxiety/stress',
            'Medication side effects'
        ],
        'immediate_actions': [
            'Sit or lie down immediately',
            'Move slowly when standing',
            'Drink water',
            'Avoid sudden position changes',
            'Eat something if hungry'
        ],
        'home_remedies': [
            'Rest in cool, dark room',
            'Deep breathing exercises',
            'Ginger tea - improves circulation',
            'Eat iron-rich foods (spinach, beetroot)',
            'Increase water intake'
        ],
        'red_flags': [
            'Dizziness with chest pain',
            'Loss of consciousness',
            'Severe headache with dizziness',
            'Difficulty speaking',
            'Persistent severe dizziness'
        ],
        'when_to_see_doctor': 'If severe, recurrent, or with other symptoms',
        'recommended_specialists': ['General Physician', 'Neurologist', 'Cardiologist']
    }
}

# Common medicines in India
COMMON_MEDICINES = {
    'paracetamol': {
        'generic': 'Paracetamol (Acetaminophen)',
        'brands': ['Crocin', 'Dolo', 'Pyral', 'Tylenol'],
        'uses': ['Fever', 'Pain', 'Headache'],
        'dosage': '500mg, 3-4 times daily',
        'precautions': 'Maximum 4g per day. Avoid alcohol. Liver disease risk'
    },
    'ibuprofen': {
        'generic': 'Ibuprofen',
        'brands': ['Brufen', 'Combiflam', 'Ibugesic'],
        'uses': ['Pain', 'Fever', 'Inflammation'],
        'dosage': '400-600mg, every 6-8 hours',
        'precautions': 'Take with food. Not for children <6 months. Stomach ulcer risk'
    },
    'omeprazole': {
        'generic': 'Omeprazole',
        'brands': ['Omez', 'Prilosec'],
        'uses': ['Acid reflux', 'Gastritis', 'GERD'],
        'dosage': '20mg, once or twice daily',
        'precautions': 'Take before meals. Long-term use monitoring needed'
    },
    'metformin': {
        'generic': 'Metformin',
        'brands': ['Glycomet', 'Diabetase'],
        'uses': ['Type 2 Diabetes'],
        'dosage': '500mg-1g, 2-3 times daily',
        'precautions': 'Monitor kidney function. Avoid in renal failure'
    },
    'lisinopril': {
        'generic': 'Lisinopril (ACE Inhibitor)',
        'brands': ['Zestril', 'Lopril'],
        'uses': ['Hypertension', 'Heart failure'],
        'dosage': '10-40mg once daily',
        'precautions': 'Monitor potassium levels. Avoid in pregnancy'
    }
}

# Drug interactions
DRUG_INTERACTIONS = {
    'paracetamol': {
        'warfarin': 'Increased bleeding risk',
        'alcohol': 'Liver damage risk',
        'methotrexate': 'Increased toxicity'
    },
    'ibuprofen': {
        'warfarin': 'Increased bleeding risk',
        'lisinopril': 'Reduced blood pressure control',
        'methotrexate': 'Reduced effectiveness',
        'aspirin': 'Increased GI bleeding risk'
    }
}

# Indian hospitals and specialists
INDIA_SPECIALISTS = {
    'General Physician': 'First point of contact for general health issues',
    'Cardiologist': 'Heart and cardiovascular system diseases',
    'Pulmonologist': 'Respiratory system and lung diseases',
    'Gastroenterologist': 'Digestive system disorders',
    'Neurologist': 'Brain and nervous system disorders',
    'Orthopedist': 'Bones, joints, and musculoskeletal issues',
    'Pediatrician': 'Children\'s health (up to 18 years)',
    'Dermatologist': 'Skin, hair, and nails',
    'Psychiatrist': 'Mental health and behavioral issues',
    'Endocrinologist': 'Hormones and metabolic disorders'
}

def generate_medical_response(symptoms, language='hi', age=None, is_chronic=False):
    """
    Generate comprehensive medical response based on symptoms
    
    Args:
        symptoms: dict with symptom information
        language: 'hi' for Hindi, 'en' for English
        age: patient age
        is_chronic: whether patient has chronic conditions
    
    Returns:
        Formatted HTML response
    """
    
    # This will be expanded with comprehensive medical logic
    return None

def check_symptom_severity(symptom, details):
    """
    Calculate severity score (0-10) for symptoms
    
    Returns:
        severity_score: 0-10 (higher = more severe)
        urgency: 'emergency', 'urgent', 'soon', 'routine'
    """
    
    # Emergency conditions
    emergency_indicators = [
        'chest pain', 'unable to breathe', 'unconscious', 'severe bleeding',
        'stroke', 'poisoning', 'severe allergic reaction'
    ]
    
    # Urgent conditions (see doctor within hours)
    urgent_indicators = [
        'high fever (>103F)', 'severe abdominal pain', 'severe headache',
        'loss of consciousness', 'difficulty swallowing'
    ]
    
    return {
        'severity_score': 0,
        'urgency': 'routine',
        'recommendation': ''
    }

def get_drug_interaction_warning(medicine1, medicine2):
    """
    Check if two medicines have interactions
    """
    med1_lower = medicine1.lower()
    med2_lower = medicine2.lower()
    
    for med, interactions in DRUG_INTERACTIONS.items():
        if med1_lower.startswith(med[:3]):
            if any(med2_lower.startswith(inter[:3]) for inter in interactions):
                return interactions[med2_lower]
    
    return None

def get_specialist_recommendation(symptom, language='hi'):
    """
    Recommend appropriate specialist based on symptom
    """
    specialist_map = {
        'chest pain': 'Cardiologist',
        'shortness of breath': 'Pulmonologist',
        'cough': 'Pulmonologist',
        'stomach pain': 'Gastroenterologist',
        'headache': 'Neurologist',
        'joint pain': 'Orthopedist',
        'skin rash': 'Dermatologist',
        'anxiety': 'Psychiatrist',
        'diabetes': 'Endocrinologist'
    }
    
    for key, specialist in specialist_map.items():
        if key.lower() in symptom.lower():
            return specialist
    
    return 'General Physician'


def _normalize_medical_text(text):
    text = str(text or '').lower()
    text = text.replace('-', ' ')
    text = text.replace('/', ' ')
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def _contains_phrase(text, phrase):
    phrase = str(phrase or '').strip().lower()
    if not phrase:
        return False

    if any('\u0900' <= ch <= '\u097f' for ch in phrase):
        return phrase in text

    pattern = r'(?<!\w)' + re.escape(phrase) + r'(?!\w)'
    return re.search(pattern, text) is not None


SYMPTOM_ALIASES = {
    'fever': ['fever', 'temperature', 'high temperature', 'bukhar', 'bukhaar', 'garmi', 'बुखार', 'ज्वर'],
    'cough': ['cough', 'khansi', 'khasi', 'cold', 'sore throat', 'throat infection', 'खांसी', 'सर्दी', 'गला खराब'],
    'headache': ['headache', 'sir dard', 'migraine', 'head pain', 'सिरदर्द', 'सिर दर्द', 'माइग्रेन'],
    'stomach pain': ['stomach pain', 'pet dard', 'pet mein dard', 'acidity', 'gas', 'nausea', 'vomit', 'ulti', 'पेट दर्द', 'पेट में दर्द', 'उल्टी', 'मतली'],
    'cold/sore throat': ['sore throat', 'throat pain', 'runny nose', 'gale mein dard', 'गले में दर्द', 'गला खराब'],
    'dizziness': ['dizziness', 'chakkar', 'vertigo', 'lightheaded', 'faint', 'chakkar aana', 'चक्कर', 'चक्कर आना'],
    'diabetes': ['diabetes', 'sugar', 'blood sugar', 'shakkar', 'madhumeh', 'मधुमेह', 'शुगर'],
    'blood pressure': ['blood pressure', 'bp', 'hypertension', 'high bp', 'low bp', 'रक्तचाप', 'हाई bp'],
    'depression|anxiety|stress|mental health': ['depression', 'anxiety', 'stress', 'panic', 'mental health', 'ghabrahat', 'चिंता', 'घबराहट', 'तनाव'],
    'chest pain|heart pain|cardiac': ['chest pain', 'heart pain', 'cardiac', 'seene mein dard', 'सीने में दर्द', 'सीने में तेज दर्द'],
    'pregnancy|pregnant|garbhavati': ['pregnant', 'pregnancy', 'garbhavati', 'गर्भवती', 'गर्भावस्था']
}


def analyze_medical_query(message, duration='', severity='', existing_diseases='', current_medications='', age=None):
    """Return a compact triage summary for a medical query."""
    text = _normalize_medical_text(message)
    duration_text = _normalize_medical_text(duration)
    severity_text = _normalize_medical_text(severity)
    disease_text = _normalize_medical_text(existing_diseases)
    medicine_text = _normalize_medical_text(current_medications)

    if age in (None, '', 'null'):
        age_value = None
    else:
        try:
            age_value = int(float(age))
        except Exception:
            age_value = None

    emergency_patterns = [
        'chest pain', 'severe chest pain', 'unable to breathe', "can't breathe", 'can not breathe',
        'shortness of breath', 'breathing difficulty', 'unconscious', 'severe bleeding', 'stroke',
        'paralysis', 'seizure', 'overdose', 'poisoning', 'suicide', 'self harm', 'suicidal',
        'सीने में दर्द', 'सांस नहीं', 'बेहोश', 'खून बहना', 'दौरा', 'आत्महत्या'
    ]
    urgent_patterns = [
        'high fever', 'very high fever', '103', '104', 'severe abdominal pain', 'constant pain',
        'difficulty swallowing', 'vomiting blood', 'blood in cough', 'blurred vision', 'confusion',
        'dehydration', 'pregnant bleeding', 'severe headache', 'persistent severe dizziness'
    ]

    matched_topics = []
    for topic, aliases in SYMPTOM_ALIASES.items():
        score = 0
        matched_aliases = []
        for alias in aliases:
            if _contains_phrase(text, alias):
                matched_aliases.append(alias)
                score += 2 if ' ' in alias or len(alias) > 5 else 1
        if score:
            matched_topics.append({
                'topic': topic,
                'score': score,
                'aliases': matched_aliases,
                'details': SYMPTOM_DATABASE.get(topic if topic in SYMPTOM_DATABASE else topic.split('|')[0], {})
            })

    emergency_hit = any(_contains_phrase(text, pattern) for pattern in emergency_patterns)
    if any(word in text for word in ['pregnant', 'pregnancy', 'garbhavati']) and any(word in text for word in ['bleeding', 'pain', 'cramp', 'cramps', 'severe']):
        emergency_hit = True

    if emergency_hit:
        urgency = 'emergency'
        severity_score = 10
    else:
        severity_score = 2 if matched_topics else 1
        matched_topic_names = [item['topic'] for item in matched_topics]
        if len(matched_topics) > 1:
            severity_score += 1
        if any('diabetes' in name for name in matched_topic_names):
            severity_score += 1
        if any('blood pressure' in name for name in matched_topic_names):
            severity_score += 1
        if severity_text in {'severe', 'very severe', 'critical', 'extreme'}:
            severity_score += 3
        if any(_contains_phrase(text, pattern) for pattern in urgent_patterns):
            severity_score += 2
        if any(token in disease_text for token in ['diabetes', 'asthma', 'heart', 'hypertension', 'kidney', 'pregnant']):
            severity_score += 1
        if age_value is not None and (age_value <= 5 or age_value >= 65):
            severity_score += 1
        if duration_text and any(token in duration_text for token in ['week', 'weeks', 'more than', '7', '10', 'days']):
            severity_score += 1

        # Chronic risk + infectious symptom combo should not remain routine.
        has_infectious = any('fever' in name or 'cough' in name or 'cold/sore throat' in name for name in matched_topic_names)
        has_chronic = any('diabetes' in name or 'blood pressure' in name for name in matched_topic_names) or any(
            token in disease_text for token in ['diabetes', 'hypertension', 'heart', 'kidney']
        )

        if any(_contains_phrase(text, pattern) for pattern in urgent_patterns):
            urgency = 'urgent'
        elif severity_score >= 6:
            urgency = 'urgent'
        elif severity_score >= 4:
            urgency = 'soon'
        else:
            urgency = 'routine'

        if urgency == 'routine' and has_infectious and has_chronic:
            urgency = 'soon'

    if emergency_hit:
        specialist = 'Emergency Medicine'
    else:
        topic_names = ' '.join(item['topic'] for item in matched_topics)
        if any(word in topic_names for word in ['chest pain', 'heart pain', 'cardiac', 'blood pressure']):
            specialist = 'Cardiologist'
        elif any(word in topic_names for word in ['cough', 'cold/sore throat', 'fever']):
            specialist = 'Pulmonologist' if any(word in text for word in ['breath', 'wheeze', 'sputum', 'phlegm', 'shortness of breath']) else 'General Physician'
        elif any(word in topic_names for word in ['stomach pain']):
            specialist = 'Gastroenterologist'
        elif any(word in topic_names for word in ['headache', 'dizziness']):
            specialist = 'Neurologist'
        elif any(word in topic_names for word in ['diabetes']):
            specialist = 'Endocrinologist'
        elif any(word in topic_names for word in ['pregnancy']):
            specialist = 'Gynecologist'
        elif any(word in topic_names for word in ['depression', 'anxiety', 'stress', 'mental health']):
            specialist = 'Psychiatrist'
        else:
            specialist = get_specialist_recommendation(text, 'en')

    possible_conditions = []
    recommendations = []
    red_flags = []

    for topic in matched_topics[:3]:
        details = topic.get('details') or {}
        possible_conditions.extend(details.get('causes', [])[:3])
        recommendations.extend(details.get('immediate_actions', [])[:3])
        red_flags.extend(details.get('red_flags', [])[:3])

    if not possible_conditions:
        possible_conditions = ['Viral infection', 'Dehydration', 'Stress-related symptoms']

    if not recommendations:
        recommendations = [
            'Rest and stay hydrated.',
            'Monitor symptom progression.',
            'Avoid self-medication unless previously prescribed.'
        ]

    if not red_flags:
        red_flags = [
            'Worsening pain or fever',
            'Trouble breathing or swallowing',
            'Confusion, fainting, or severe weakness'
        ]

    if any(token in medicine_text for token in ['warfarin', 'blood thinner', 'lisinopril', 'aspirin']):
        recommendations.append('Mention current medicines to the doctor to check for interactions.')

    if age_value is not None:
        recommendations.append(f'Age noted: {age_value}. Age can affect urgency and medicine choice.')

    recommendations.append('Share symptom duration, fever level, and any existing diseases during consultation.')

    urgency_label = {
        'emergency': 'Emergency',
        'urgent': 'Urgent',
        'soon': 'Soon',
        'routine': 'Routine'
    }[urgency]

    severity_score = max(1, min(int(severity_score), 10))
    severity_label = 'Mild'
    if severity_score >= 9:
        severity_label = 'Critical'
    elif severity_score >= 7:
        severity_label = 'Severe'
    elif severity_score >= 5:
        severity_label = 'Moderate'
    elif severity_score >= 3:
        severity_label = 'Mild to Moderate'

    def _unique(items):
        seen = set()
        result = []
        for item in items:
            item = str(item).strip()
            if not item or item in seen:
                continue
            seen.add(item)
            result.append(item)
        return result

    return {
        'normalized_text': text,
        'matched_topics': matched_topics,
        'primary_topic': matched_topics[0]['topic'] if matched_topics else 'general',
        'severity_score': severity_score,
        'severity_label': severity_label,
        'urgency': urgency,
        'urgency_label': urgency_label,
        'specialistType': specialist,
        'possibleConditions': _unique(possible_conditions)[:5],
        'recommendations': _unique(recommendations)[:6],
        'redFlags': _unique(red_flags)[:5],
        'confidence': 'high' if len(matched_topics) >= 2 else 'medium' if matched_topics else 'low',
        'summary': f'{severity_label} symptoms with {urgency_label.lower()} priority. Suggested specialist: {specialist}.',
        'sources': []
    }


def build_medical_html_response(message, language='hi'):
    """Build a medically useful HTML response for the assistant UI."""
    analysis = analyze_medical_query(message)
    is_hindi = (language or 'hi').lower().startswith('hi')
    primary_topic = analysis.get('primary_topic', 'general')
    topic_lookup = primary_topic if primary_topic in SYMPTOM_DATABASE else 'fever'
    topic_info = SYMPTOM_DATABASE.get(topic_lookup, {})
    topic_title = primary_topic.replace('|', ' / ').title() if primary_topic else 'General Health'

    if analysis['urgency'] == 'emergency':
        return (
            '<div class="medical-response">'
            f"<h4><i class='fas fa-ambulance'></i> {'Emergency Alert' if not is_hindi else 'आपातकालीन चेतावनी'}</h4>"
            f"<div class='alert alert-danger'><strong>{'Call 108/112 now' if not is_hindi else 'तुरंत 108/112 पर कॉल करें'}</strong></div>"
            f"<p>{'Go to the nearest emergency facility immediately.' if not is_hindi else 'तुरंत नजदीकी अस्पताल/इमरजेंसी में जाएं।'}</p>"
            f"<p><strong>{'Suggested specialist' if not is_hindi else 'सुझाया गया विशेषज्ञ'}:</strong> {analysis['specialistType']}</p>"
            '</div>'
        )

    causes = analysis.get('possibleConditions') or topic_info.get('causes', [])[:4]
    actions = analysis.get('recommendations') or topic_info.get('immediate_actions', [])[:4]
    warnings = analysis.get('redFlags') or topic_info.get('red_flags', [])[:4]
    urgency_text = analysis.get('urgency_label', 'Routine')
    severity_text = analysis.get('severity_label', 'Mild')
    specialist = analysis.get('specialistType', 'General Physician')
    matched_topics = ', '.join(item['topic'].replace('|', ' / ').title() for item in analysis.get('matched_topics', [])[:3])

    if is_hindi:
        return f'''
            <div class="medical-response">
                <h4><i class="fas fa-stethoscope"></i> {topic_title if topic_title else 'स्वास्थ्य विश्लेषण'}</h4>
                <div style="margin-top:10px;padding:10px;border-radius:8px;background:#eff6ff;border-left:4px solid #3b82f6;">
                    <strong>तुरंत प्राथमिकता:</strong> {urgency_text} <br/>
                    <strong>Severity:</strong> {severity_text} ({analysis['severity_score']}/10) <br/>
                    <strong>सुझाया गया विशेषज्ञ:</strong> {specialist}
                </div>
                {f"<p style='margin-top:8px;color:#475569;'><strong>संबंधित लक्षण:</strong> {matched_topics}</p>" if matched_topics else ''}
                <div style="margin-top: 12px;">
                    <h5 style="color: #2563eb; margin-bottom: 8px;">संभावित कारण:</h5>
                    <ul style="margin: 0; padding-left: 20px;">
                        {''.join(f'<li>{cause}</li>' for cause in causes[:5])}
                    </ul>
                </div>
                <div style="margin-top: 12px;">
                    <h5 style="color: #059669; margin-bottom: 8px;">अभी क्या करें:</h5>
                    <ul style="margin: 0; padding-left: 20px;">
                        {''.join(f'<li>{action}</li>' for action in actions[:5])}
                    </ul>
                </div>
                <div style="margin-top: 12px;">
                    <h5 style="color: #dc2626; margin-bottom: 8px;">⚠️ चेतावनी संकेत:</h5>
                    <ul style="margin: 0; padding-left: 20px;">
                        {''.join(f'<li>{warning}</li>' for warning in warnings[:4])}
                    </ul>
                </div>
                <div style="margin-top: 12px; padding: 10px; background: #e0f2fe; border-radius: 6px; border-left: 4px solid #0284c7;">
                    <strong>🏥 विशेषज्ञ:</strong> {specialist}<br/>
                    <strong>⏱️ कब मिलें:</strong> {topic_info.get('when_to_see_doctor', 'लक्षण बढ़ें या 2-3 दिन में सुधार न हो')}
                </div>
            </div>
        '''

    return f'''
        <div class="medical-response">
            <h4><i class="fas fa-stethoscope"></i> {topic_title if topic_title else 'Medical Guidance'}</h4>
            <div style="margin-top:10px;padding:10px;border-radius:8px;background:#eff6ff;border-left:4px solid #3b82f6;">
                <strong>Urgency:</strong> {urgency_text} <br/>
                <strong>Severity:</strong> {severity_text} ({analysis['severity_score']}/10) <br/>
                <strong>Suggested specialist:</strong> {specialist}
            </div>
            {f"<p style='margin-top:8px;color:#475569;'><strong>Related symptoms:</strong> {matched_topics}</p>" if matched_topics else ''}
            <div style="margin-top: 12px;">
                <h5 style="color: #2563eb; margin-bottom: 8px;">Possible Causes:</h5>
                <ul style="margin: 0; padding-left: 20px;">
                    {''.join(f'<li>{cause}</li>' for cause in causes[:5])}
                </ul>
            </div>
            <div style="margin-top: 12px;">
                <h5 style="color: #059669; margin-bottom: 8px;">What To Do Now:</h5>
                <ul style="margin: 0; padding-left: 20px;">
                    {''.join(f'<li>{action}</li>' for action in actions[:5])}
                </ul>
            </div>
            <div style="margin-top: 12px;">
                <h5 style="color: #dc2626; margin-bottom: 8px;">Warning Signs:</h5>
                <ul style="margin: 0; padding-left: 20px;">
                    {''.join(f'<li>{warning}</li>' for warning in warnings[:4])}
                </ul>
            </div>
            <div style="margin-top: 12px; padding: 10px; background: #e0f2fe; border-radius: 6px; border-left: 4px solid #0284c7;">
                <strong>🏥 Specialist:</strong> {specialist}<br/>
                <strong>⏱️ See a doctor:</strong> {topic_info.get('when_to_see_doctor', 'If symptoms worsen or do not improve within 2-3 days')}
            </div>
        </div>
    '''
