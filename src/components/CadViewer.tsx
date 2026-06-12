import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Rotate3d, Compass, Grid, Maximize, Eye } from 'lucide-react';

interface CadViewerProps {
  initialModel?: 'gear' | 'bracket' | 'piston';
}

export const CadViewer: React.FC<CadViewerProps> = ({ initialModel = 'gear' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeModel, setActiveModel] = useState<'gear' | 'bracket' | 'piston'>(initialModel);
  const [wireframe, setWireframe] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [rotationSpeed, setRotationSpeed] = useState<number>(0.005);
  const [statusText, setStatusText] = useState<string>('READY');

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const gridHelperRef = useRef<THREE.GridHelper | null>(null);
  const isInteractingRef = useRef<boolean>(false);

  // Re-build target mesh inside model group
  const buildMesh = (modelType: 'gear' | 'bracket' | 'piston', isWireframe: boolean) => {
    if (!modelGroupRef.current) return;

    // Clear previous children
    while (modelGroupRef.current.children.length > 0) {
      const obj = modelGroupRef.current.children[0];
      modelGroupRef.current.remove(obj);
    }

    const material = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      wireframe: isWireframe,
      roughness: 0.3,
      metalness: 0.8,
      flatShading: true,
      side: THREE.DoubleSide
    });

    const steelMaterial = new THREE.MeshStandardMaterial({
      color: 0x6b7280,
      wireframe: isWireframe,
      roughness: 0.2,
      metalness: 0.9,
      flatShading: true
    });

    const accentMaterial = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      wireframe: isWireframe,
      roughness: 0.4,
      metalness: 0.5,
    });

    if (modelType === 'gear') {
      // Create a Spur Gear
      const gearGroup = new THREE.Group();

      // Main center hub
      const hubGeom = new THREE.CylinderGeometry(0.8, 0.8, 0.8, 32);
      const hub = new THREE.Mesh(hubGeom, steelMaterial);
      gearGroup.add(hub);

      // Web/disk connector
      const diskGeom = new THREE.CylinderGeometry(2.2, 2.2, 0.3, 32);
      const disk = new THREE.Mesh(diskGeom, material);
      gearGroup.add(disk);

      // Shaft bore hole (inner empty tube visual)
      const boreGeom = new THREE.CylinderGeometry(0.4, 0.4, 0.9, 16);
      const boreMat = new THREE.MeshStandardMaterial({ color: 0x111827, wireframe: isWireframe });
      const bore = new THREE.Mesh(boreGeom, boreMat);
      gearGroup.add(bore);

      // Gear teeth (30 teeth)
      const numTeeth = 24;
      const teethWidth = 0.3;
      const teethHeight = 0.4;
      const teethDepth = 0.4;
      const toothGeom = new THREE.BoxGeometry(teethWidth, teethHeight, teethDepth);

      for (let i = 0; i < numTeeth; i++) {
        const angle = (i / numTeeth) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeom, material);
        tooth.position.x = Math.cos(angle) * 2.2;
        tooth.position.z = Math.sin(angle) * 2.2;
        tooth.rotation.y = -angle;
        gearGroup.add(tooth);
      }

      modelGroupRef.current.add(gearGroup);
      setStatusText('GEAR_ASSEMBLY_LOADED: 24t Spur Gear [SolidWorks Parametric]');
    } else if (modelType === 'bracket') {
      // Create a structural bracket (L-bracket)
      const bracketGroup = new THREE.Group();

      // Horizontal plate
      const horizGeom = new THREE.BoxGeometry(3, 0.25, 2);
      const horiz = new THREE.Mesh(horizGeom, material);
      horiz.position.set(0, -0.875, 0);
      bracketGroup.add(horiz);

      // Vertical plate
      const vertGeom = new THREE.BoxGeometry(0.25, 2, 2);
      const vert = new THREE.Mesh(vertGeom, material);
      vert.position.set(-1.375, 0, 0);
      bracketGroup.add(vert);

      // Support Rib (triangular gusset)
      const gussetShape = new THREE.Shape();
      gussetShape.moveTo(-1.25, -0.75);
      gussetShape.lineTo(-1.25, 0.75);
      gussetShape.lineTo(1.25, -0.75);
      gussetShape.closePath();

      const extrudeSettings = { depth: 0.2, bevelEnabled: false };
      const gussetGeom = new THREE.ExtrudeGeometry(gussetShape, extrudeSettings);
      gussetGeom.center();
      const gusset = new THREE.Mesh(gussetGeom, steelMaterial);
      gusset.position.set(-0.5, -0.2, 0);
      bracketGroup.add(gusset);

      // Drill holes (represented as cylinders with dark material)
      const holeGeom = new THREE.CylinderGeometry(0.2, 0.2, 0.35, 16);
      const holeMat = new THREE.MeshStandardMaterial({ color: 0x111827, wireframe: isWireframe });

      const hole1 = new THREE.Mesh(holeGeom, holeMat);
      hole1.position.set(0.8, -0.875, 0.5);
      bracketGroup.add(hole1);

      const hole2 = new THREE.Mesh(holeGeom, holeMat);
      hole2.position.set(0.8, -0.875, -0.5);
      bracketGroup.add(hole2);

      modelGroupRef.current.add(bracketGroup);
      setStatusText('BRACKET_LOADED: Structural Mount [Inventor Parametric]');
    } else if (modelType === 'piston') {
      // Create an actuator / piston assembly
      const pistonGroup = new THREE.Group();

      // Outer housing cylinder
      const cylGeom = new THREE.CylinderGeometry(1.0, 1.0, 2.5, 32);
      // Top cap
      const capGeom = new THREE.CylinderGeometry(1.1, 1.1, 0.3, 32);
      const cap = new THREE.Mesh(capGeom, accentMaterial);
      cap.position.y = 1.35;
      pistonGroup.add(cap);

      // Main cylinder body
      const body = new THREE.Mesh(cylGeom, material);
      pistonGroup.add(body);

      // Steel piston shaft
      const shaftGeom = new THREE.CylinderGeometry(0.3, 0.3, 2.8, 16);
      const shaft = new THREE.Mesh(shaftGeom, steelMaterial);
      shaft.position.y = 1.2;
      pistonGroup.add(shaft);

      // Rod end eye (attachment ring)
      const ringGeom = new THREE.TorusGeometry(0.4, 0.15, 8, 24);
      const ring = new THREE.Mesh(ringGeom, accentMaterial);
      ring.position.y = 2.7;
      ring.rotation.x = Math.PI / 2;
      pistonGroup.add(ring);

      modelGroupRef.current.add(pistonGroup);
      setStatusText('ACTUATOR_LOADED: Dual-Acting Pneumatic [Fusion 360 T-Splines]');
    }
  };

  // Trigger rebuild when activeModel or wireframe updates
  useEffect(() => {
    buildMesh(activeModel, wireframe);
  }, [activeModel, wireframe]);

  // Main canvas initialization
  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Create Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Create Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(4, 3, 5);
    cameraRef.current = camera;

    // Create Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Clear previous canvas
    while (containerRef.current.firstChild) {
      containerRef.current.removeChild(containerRef.current.firstChild);
    }
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 1.8; // Don't allow camera under floor
    controls.addEventListener('start', () => { isInteractingRef.current = true; });
    controls.addEventListener('end', () => { isInteractingRef.current = false; });
    controlsRef.current = controls;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(5, 10, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x06b6d4, 0.8); // Cyannish fill light
    dirLight2.position.set(-5, -5, -5);
    scene.add(dirLight2);

    // Grid Helper
    const gridHelper = new THREE.GridHelper(10, 20, 0x06b6d4, 0x1f2937);
    gridHelper.position.y = -1.5;
    scene.add(gridHelper);
    gridHelperRef.current = gridHelper;

    // Model Group
    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    modelGroupRef.current = modelGroup;

    // Build the initial mesh
    buildMesh(activeModel, wireframe);

    // Animation Loop
    let animationFrameId: number;
    
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Handle orbital control physics
      if (controlsRef.current) {
        controlsRef.current.update();
      }

      // Rotate model when user is not dragging
      if (modelGroupRef.current && rotationSpeed > 0 && !isInteractingRef.current) {
        modelGroupRef.current.rotation.y += rotationSpeed;
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    // Handle Window Resize
    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Controls Handlers
  const handleResetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(4, 3, 5);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
      setStatusText('CAMERA_VIEWPORT_RESET');
    }
  };

  const toggleGrid = () => {
    if (gridHelperRef.current) {
      gridHelperRef.current.visible = !showGrid;
      setShowGrid(!showGrid);
      setStatusText(`GRID_HELPER: ${!showGrid ? 'ON' : 'OFF'}`);
    }
  };

  const toggleRotation = () => {
    const nextSpeed = rotationSpeed === 0 ? 0.005 : 0;
    setRotationSpeed(nextSpeed);
    setStatusText(`AUTO_SPIN: ${nextSpeed > 0 ? 'ON' : 'OFF'}`);
  };

  return (
    <div className="hero-viewer-container blueprint-grid">
      {/* CAD Overlay Header */}
      <div className="viewer-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="status-dot"></span>
          <span>SYS_VIEWPORT: ACTIVE</span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)' }}>
          {statusText}
        </div>
      </div>

      {/* Model Selection Sidebar */}
      <div className="viewer-sidebar">
        <button 
          onClick={() => setActiveModel('gear')} 
          className={`viewer-btn ${activeModel === 'gear' ? 'active' : ''}`}
          title="Load Spur Gear"
        >
          <Rotate3d size={18} />
        </button>
        <button 
          onClick={() => setActiveModel('bracket')} 
          className={`viewer-btn ${activeModel === 'bracket' ? 'active' : ''}`}
          title="Load Bracket"
        >
          <Compass size={18} />
        </button>
        <button 
          onClick={() => setActiveModel('piston')} 
          className={`viewer-btn ${activeModel === 'piston' ? 'active' : ''}`}
          title="Load Pneumatic Actuator"
        >
          <Maximize size={18} style={{ transform: 'rotate(45deg)' }} />
        </button>
      </div>

      {/* Interactive Canvas */}
      <div ref={containerRef} className="viewer-canvas" />

      {/* CAD Overlay Controls Footer */}
      <div className="viewer-controls-overlay">
        <button 
          onClick={handleResetCamera} 
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
          className="viewer-control-item"
        >
          <Compass size={14} />
          <span>Reset Camera</span>
        </button>
        <button 
          onClick={toggleGrid}
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
          className="viewer-control-item"
        >
          <Grid size={14} style={{ color: showGrid ? 'var(--accent-cyan)' : 'inherit' }} />
          <span>Grid: {showGrid ? 'ON' : 'OFF'}</span>
        </button>
        <button 
          onClick={() => {
            setWireframe(!wireframe);
            setStatusText(`SHADING_MODE: ${!wireframe ? 'WIREFRAME' : 'SOLID'}`);
          }}
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
          className="viewer-control-item"
        >
          <Eye size={14} style={{ color: wireframe ? 'var(--accent-cyan)' : 'inherit' }} />
          <span>Wireframe: {wireframe ? 'ON' : 'OFF'}</span>
        </button>
        <button 
          onClick={toggleRotation}
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
          className="viewer-control-item"
        >
          <Rotate3d size={14} style={{ color: rotationSpeed > 0 ? 'var(--accent-cyan)' : 'inherit' }} />
          <span>Auto Spin: {rotationSpeed > 0 ? 'ON' : 'OFF'}</span>
        </button>
      </div>
    </div>
  );
};
export default CadViewer;
