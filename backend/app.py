import os
import json
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.utils import secure_filename

app = Flask(__name__)
# Enable CORS so the React frontend can make API requests
CORS(app, resources={r"/api/*": {"origins": "*"}})

# SQLite database configuration
db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cad_portfolio.db')
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Uploads configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

db = SQLAlchemy(app)

# Database Models
class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    software = db.Column(db.String(50), nullable=False)  # "SolidWorks" | "Fusion 360" | "Inventor" | "AutoCAD"
    category = db.Column(db.String(50), nullable=False)
    materials = db.Column(db.String(200), nullable=False)
    features = db.Column(db.Text, nullable=False)  # Semicolon-separated values
    imageUrl = db.Column(db.String(255), nullable=False)
    specs = db.Column(db.Text, nullable=False)  # JSON-encoded dictionary
    blueprintUrl = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        try:
            specs_dict = json.loads(self.specs)
        except Exception:
            specs_dict = {}

        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "software": self.software,
            "category": self.category,
            "materials": [m.strip() for m in self.materials.split(',') if m.strip()],
            "features": [f.strip() for f in self.features.split(';') if f.strip()],
            "imageUrl": self.imageUrl,
            "specs": specs_dict,
            "blueprintUrl": self.blueprintUrl,
            "createdAt": self.created_at.isoformat()
        }

class Inquiry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    company = db.Column(db.String(100), nullable=True)
    message = db.Column(db.Text, nullable=False)
    projectTitle = db.Column(db.String(100), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "company": self.company,
            "message": self.message,
            "projectTitle": self.projectTitle,
            "createdAt": self.created_at.isoformat()
        }

# Initial mock data loader
def seed_database():
    if Project.query.first() is not None:
        return

    mock_projects = [
        Project(
            title="Heavy-Duty Dual-Drive Gearbox",
            description="A high-torque mechanical reduction gearbox designed for industrial conveyors. Engineered with helical gears to distribute load evenly, minimize backlash, and lower vibration levels under peak loads.",
            software="SolidWorks",
            category="Mechanical Power Transmission",
            materials="Steel 4140 (Gears), Bronze SAE 660 (Bushings), Aluminum 6061-T6 (Casing)",
            features="Double reduction gear configuration;Integrated FEA stress analysis reports;Oil-bath lubrication pathways;Fully toleranced assembly clearances",
            imageUrl="/renders/gearbox_render.png",
            specs=json.dumps({
                "Dimensions": "340 x 210 x 180 mm",
                "Operating Torque": "450 N·m",
                "Reduction Ratio": "12.5:1",
                "Tolerance Class": "ISO 2768-m (Medium)",
                "Weight": "14.2 kg"
            }),
            blueprintUrl="/renders/gearbox_blueprint.png"
        ),
        Project(
            title="Ergonomic Smart Controller",
            description="A concept gamepad controller designed for high-performance esports. Focused on hand-mapping ergonomics, optimization of split injection molds, and dynamic internal structural lattice ribs for durability.",
            software="Fusion 360",
            category="Consumer Electronics",
            materials="ABS Plastic (Shell), Polycarbonate (Buttons), Silicone Rubber (Grips)",
            features="Advanced T-Splines organic modeling;Injection molding draft angle analysis;Internal ribbing for drop impact resistance;Fused textured grip design",
            imageUrl="/renders/controller_render.png",
            specs=json.dumps({
                "Dimensions": "162 x 115 x 63 mm",
                "Battery Capacity": "1200 mAh",
                "Draft Angles": "Minimum 2.5 degrees",
                "Wall Thickness": "Consistent 2.0 mm",
                "Weight": "245 g"
            }),
            blueprintUrl="/renders/controller_blueprint.png"
        ),
        Project(
            title="Pneumatic Linear Actuator",
            description="High-precision double-acting linear actuator designed for automated packaging lines. Focuses on tight fluid seals, anodized wear-resistant slide cylinders, and integrated magnetic position sensors.",
            software="Autodesk Inventor",
            category="Mechatronics & Automation",
            materials="Titanium Grade 5 (Rod), Viton (Seals), Anodized Aluminum 7075 (Cylinder)",
            features="Dynamic pressure seal assembly;FEA buckling analysis on rod extension;Integrated limit switch brackets;Parametric iParts configuration table",
            imageUrl="/renders/actuator_render.png",
            specs=json.dumps({
                "Bore Diameter": "40 mm",
                "Stroke Length": "150 mm",
                "Max Pressure": "10 bar (145 psi)",
                "Rod Tolerance": "f7 ground precision",
                "Weight": "1.85 kg"
            }),
            blueprintUrl="/renders/actuator_blueprint.png"
        ),
        Project(
            title="HVAC Plant Room Layout",
            description="Comprehensive engineering layout for a commercial building plant room. Integrates complex chillers, hydronic pumps, distribution manifold layouts, and precise schematic piping and instrumentation diagrams (P&IDs).",
            software="AutoCAD",
            category="Facility Layout & Drafting",
            materials="Not Applicable (Engineering Schematic)",
            features="Clean multi-layer organizational system;Standard ANSI piping symbol library;True-scale structural grid alignment;Complete isometric routing schedules",
            imageUrl="/renders/hvac_layout_render.png",
            specs=json.dumps({
                "Drawing Scale": "1:50",
                "Sheet Size": "ISO A0 (1189 x 841 mm)",
                "Active Layers": "36 Layers",
                "Standards": "ASHRAE Standard 15 & 34",
                "Revision Level": "Rev C - Final Coordination"
            }),
            blueprintUrl="/renders/hvac_layout_blueprint.png"
        )
    ]

    db.session.bulk_save_objects(mock_projects)
    db.session.commit()
    print("Database seeded with sample portfolio projects successfully!")

# API Routes
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "cad-portfolio-backend", "time": datetime.utcnow().isoformat()})

@app.route('/api/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if file:
        filename = secure_filename(file.filename)
        # Prepend a timestamp to avoid overwrites
        unique_filename = f"{int(datetime.utcnow().timestamp())}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
        file.save(filepath)
        
        # Return the URL that the frontend can use to access this file
        file_url = f"/api/uploads/{unique_filename}"
        return jsonify({"url": file_url}), 201

@app.route('/api/uploads/<filename>', methods=['GET'])
def serve_upload(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/api/projects', methods=['GET'])
def get_projects():
    projects = Project.query.order_by(Project.created_at.desc()).all()
    return jsonify([p.to_dict() for p in projects])

@app.route('/api/projects', methods=['POST'])
def add_project():
    data = request.get_json() or {}
    required = ['title', 'description', 'software', 'category', 'materials', 'features', 'imageUrl', 'specs']
    for field in required:
        if field not in data:
            return jsonify({"error": f"Missing required field: {field}"}), 400

    try:
        new_project = Project(
            title=data['title'],
            description=data['description'],
            software=data['software'],
            category=data['category'],
            materials=data['materials'] if isinstance(data['materials'], str) else ",".join(data['materials']),
            features=data['features'] if isinstance(data['features'], str) else ";".join(data['features']),
            imageUrl=data['imageUrl'],
            specs=json.dumps(data['specs']) if isinstance(data['specs'], dict) else data['specs'],
            blueprintUrl=data.get('blueprintUrl')
        )
        db.session.add(new_project)
        db.session.commit()
        return jsonify(new_project.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/api/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    project = Project.query.get(project_id)
    if not project:
        return jsonify({"error": "Project not found"}), 404
    try:
        db.session.delete(project)
        db.session.commit()
        return jsonify({"success": True, "message": f"Project {project_id} deleted successfully"})
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/api/inquiry', methods=['POST'])
def create_inquiry():
    data = request.get_json() or {}
    if not data.get('name') or not data.get('email') or not data.get('message'):
        return jsonify({"error": "Name, Email, and Message are required fields"}), 400

    try:
        new_inquiry = Inquiry(
            name=data['name'],
            email=data['email'],
            company=data.get('company', ''),
            message=data['message'],
            projectTitle=data.get('projectTitle', '')
        )
        db.session.add(new_inquiry)
        db.session.commit()
        return jsonify(new_inquiry.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@app.route('/api/inquiries', methods=['GET'])
def get_inquiries():
    # In a production environment, this would be admin authenticated.
    inquiries = Inquiry.query.order_by(Inquiry.created_at.desc()).all()
    return jsonify([i.to_dict() for i in inquiries])

@app.route('/api/inquiries/<int:inquiry_id>', methods=['DELETE'])
def delete_inquiry(inquiry_id):
    inquiry = Inquiry.query.get(inquiry_id)
    if not inquiry:
        return jsonify({"error": "Inquiry not found"}), 404
    try:
        db.session.delete(inquiry)
        db.session.commit()
        return jsonify({"success": True, "message": f"Inquiry {inquiry_id} deleted"})
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# Initialize DB on first run
with app.app_context():
    db.create_all()
    seed_database()

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
