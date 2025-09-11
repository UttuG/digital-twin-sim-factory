import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';

// --- Helper Components ---

// Displays an alert message
const AlertPopup = ({ alert, onClose }) => {
  if (!alert) return null;

  return (
    <div className="absolute top-5 right-5 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg shadow-lg z-50 animate-fade-in-down">
      <div className="flex">
        <div className="py-1">
          <svg className="h-6 w-6 text-red-500 mr-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.031-1.742 3.031H4.42c-1.532 0-2.492-1.697-1.742-3.031l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 011-1h.008a1 1 0 011 1v3.992a1 1 0 11-2 0V5z" clipRule="evenodd" />
          </svg>
        </div>
        <div>
          <p className="font-bold">Anomaly Detected!</p>
          <p className="text-sm">{alert.message}</p>
        </div>
        <button onClick={onClose} className="ml-4 text-red-500 hover:text-red-700">&times;</button>
      </div>
    </div>
  );
};

// Represents a single machine on the factory floor
const Machine = ({ machine, onMouseEnter, onMouseLeave, onMouseDown, isPlacementMode, isSelected, onClick, onResizeStart }) => {
    const statusFill = useMemo(() => {
        switch (machine.status) {
            case 'Running': return 'fill-green-500/50';
            case 'Idle': return 'fill-yellow-500/50';
            case 'Error': return 'fill-red-500/50';
            default: return 'fill-gray-500/50';
        }
    }, [machine.status]);
    
    const strokeColor = useMemo(() => {
        switch (machine.status) {
            case 'Running': return 'stroke-green-400';
            case 'Idle': return 'stroke-yellow-400';
            case 'Error': return 'stroke-red-400';
            default: return 'stroke-gray-400';
        }
    }, [machine.status]);

  const placementCursor = isPlacementMode ? 'cursor-move' : 'cursor-pointer';
  const selectionStroke = isSelected ? 'stroke-cyan-400 stroke-[3px]' : '';

  return (
    <g
      onMouseEnter={(e) => !isPlacementMode && onMouseEnter(e, { ...machine, type: 'machine' })}
      onMouseLeave={() => !isPlacementMode && onMouseLeave()}
      onMouseDown={(e) => isPlacementMode && onMouseDown(e, machine.id)}
      onClick={(e) => isPlacementMode && onClick(e, machine.id, 'machine')}
      className={placementCursor}
    >
      <rect
        x={machine.position.x}
        y={machine.position.y}
        width={machine.size?.w || 50}
        height={machine.size?.h || 50}
        className={`${statusFill} ${strokeColor} stroke-2 transition-all duration-300 hover:stroke-white ${selectionStroke}`}
        rx="5"
      />
       <text x={machine.position.x + (machine.size?.w || 50) / 2} y={machine.position.y + (machine.size?.h || 50) / 2 + 5} textAnchor="middle" fill="white" className="font-sans text-xs pointer-events-none">{machine.id}</text>
       {isSelected && isPlacementMode && <ResizeHandles component={machine} onResizeStart={onResizeStart} />}
    </g>
  );
};

// Represents a conveyor belt
const Conveyor = ({ conveyor, onMouseEnter, onMouseLeave, isPlacementMode, isSelected, onClick, onMouseDown, onResizeStart }) => {
    const statusFill = conveyor.status === 'Running' ? 'fill-blue-500/50' : 'fill-gray-500/50';
    const strokeColor = conveyor.status === 'Running' ? 'stroke-blue-400' : 'stroke-gray-400';
    const selectionStroke = isSelected ? 'stroke-cyan-400 stroke-[3px]' : '';

    return (
        <g
            onMouseEnter={(e) => !isPlacementMode && onMouseEnter(e, { ...conveyor, type: 'conveyor' })}
            onMouseLeave={onMouseLeave}
            onClick={(e) => isPlacementMode && onClick(e, conveyor.id, 'conveyor')}
            onMouseDown={(e) => isPlacementMode && onMouseDown(e, conveyor.id)}
            className="cursor-pointer"
        >
            <rect
                x={conveyor.position.x}
                y={conveyor.position.y}
                width={conveyor.size.w}
                height={conveyor.size.h}
                className={`${statusFill} ${strokeColor} stroke-2 transition-all duration-300 hover:stroke-white ${selectionStroke}`}
                rx="3"
            />
            <text x={conveyor.position.x + conveyor.size.w / 2} y={conveyor.position.y + conveyor.size.h / 2 + 4} textAnchor="middle" fill="white" className="font-sans text-[10px] pointer-events-none">
                {conveyor.id}
            </text>
            {isSelected && isPlacementMode && <ResizeHandles component={conveyor} onResizeStart={onResizeStart} />}
        </g>
    );
}

// Represents resize handles for a component
const ResizeHandles = ({ component, onResizeStart }) => {
    const { position, size } = component;
    const handleSize = 8;
    const handles = [
        { id: 'top-left', cursor: 'nwse-resize', x: position.x - handleSize / 2, y: position.y - handleSize / 2 },
        { id: 'top-right', cursor: 'nesw-resize', x: position.x + size.w - handleSize / 2, y: position.y - handleSize / 2 },
        { id: 'bottom-left', cursor: 'nesw-resize', x: position.x - handleSize / 2, y: position.y + size.h - handleSize / 2 },
        { id: 'bottom-right', cursor: 'nwse-resize', x: position.x + size.w - handleSize / 2, y: position.y + size.h - handleSize / 2 },
    ];

    return (
        <g>
            {handles.map(handle => (
                <rect
                    key={handle.id}
                    x={handle.x}
                    y={handle.y}
                    width={handleSize}
                    height={handleSize}
                    fill="white"
                    stroke="black"
                    strokeWidth="1"
                    className={`cursor-${handle.cursor}`}
                    onMouseDown={(e) => onResizeStart(e, component.id, handle.id)}
                />
            ))}
        </g>
    );
};


// --- Main Application Component ---
export default function App() {
  const initialMachines = [
    // Production Line
    { id: 'CNC-01', type: 'machine', position: { x: 250, y: 350 }, status: 'Running', data: { temperature: 80, pressure: 1200, output: 150 }, size: { w: 50, h: 50 }, pipelineStage: 'Processing', displayFields: { temperature: true, pressure: true, output: true } },
    { id: 'MOLD-A', type: 'machine', position: { x: 350, y: 350 }, status: 'Idle', data: { temperature: 45, pressure: 800, output: 0 }, size: { w: 50, h: 50 }, pipelineStage: 'Manufacturing', displayFields: { temperature: true, pressure: true, output: true } },
    // Shipping containers based on blueprint
    { id: 'SHIP-01', type: 'machine', position: { x: 305, y: 150 }, status: 'Idle', data: {}, size: { w: 90, h: 140 }, pipelineStage: 'Shipping' },
    { id: 'SHIP-02', type: 'machine', position: { x: 505, y: 150 }, status: 'Idle', data: {}, size: { w: 90, h: 140 }, pipelineStage: 'Shipping' },
    { id: 'SHIP-03', type: 'machine', position: { x: 705, y: 150 }, status: 'Idle', data: {}, size: { w: 90, h: 140 }, pipelineStage: 'Shipping' },
     // Order Pickers (represented as small machines)
    { id: 'PICK-1', type: 'machine', position: { x: 250, y: 100 }, status: 'Running', data: {}, size: {w: 20, h: 20}, pipelineStage: 'Logistics' },
    { id: 'PICK-2', type: 'machine', position: { x: 450, y: 250 }, status: 'Idle', data: {}, size: {w: 20, h: 20}, pipelineStage: 'Logistics' },
    { id: 'PICK-3', type: 'machine', position: { x: 650, y: 320 }, status: 'Running', data: {}, size: {w: 20, h: 20}, pipelineStage: 'Logistics' },
  ];

  const initialConveyors = [
      { id: 'CV-LOAD', type: 'conveyor', position: { x: 150, y: 60 }, size: { w: 650, h: 30 }, status: 'Running', data: { throughput: 500 }, pipelineStage: 'Receiving', displayFields: { throughput: true } },
      { id: 'CV-01', type: 'conveyor', position: { x: 250, y: 100 }, size: { w: 30, h: 200 }, status: 'Running', data: { throughput: 450 }, pipelineStage: 'Processing', displayFields: { throughput: true } },
      { id: 'CV-02', type: 'conveyor', position: { x: 450, y: 100 }, size: { w: 30, h: 200 }, status: 'Idle', data: { throughput: 0 }, pipelineStage: 'Processing', displayFields: { throughput: true } },
      { id: 'CV-03', type: 'conveyor', position: { x: 650, y: 100 }, size: { w: 30, h: 200 }, status: 'Running', data: { throughput: 520 }, pipelineStage: 'Processing', displayFields: { throughput: true } },
  ];

  const [components, setComponents] = useState([...initialMachines, ...initialConveyors]);
  const [hoveredInfo, setHoveredInfo] = useState(null);
  const [alert, setAlert] = useState(null);
  const [blueprint, setBlueprint] = useState(null);
  
  // New states for placement mode
  const [isPlacementMode, setIsPlacementMode] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [newMachineId, setNewMachineId] = useState("");
  const [draggingInfo, setDraggingInfo] = useState({ id: null, offset: {x: 0, y: 0} });
  const svgRef = useRef(null);
  const leaveTimeoutRef = useRef(null);
  const alertRef = useRef(alert);
  alertRef.current = alert;

  // New states for panning
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, width: 900, height: 500 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStartPoint, setPanStartPoint] = useState({ x: 0, y: 0 });

  // New states for AI layout generation
  const [model, setModel] = useState(null);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [isGeneratingLayout, setIsGeneratingLayout] = useState(false);
  const mediaRef = useRef(null);

  // Simulation mode state
  const [isSimModeOn, setIsSimModeOn] = useState(true);

  // Resize state
  const [resizingInfo, setResizingInfo] = useState({ id: null, handle: null });


  useEffect(() => {
    // Load TensorFlow.js and COCO-SSD model scripts
    const scriptTf = document.createElement('script');
    scriptTf.src = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs';
    scriptTf.async = true;
    document.body.appendChild(scriptTf);

    const scriptCoco = document.createElement('script');
    scriptCoco.src = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd';
    scriptCoco.async = true;
    document.body.appendChild(scriptCoco);

    return () => {
        // Clean up scripts when component unmounts
        if (document.body.contains(scriptTf)) {
            document.body.removeChild(scriptTf);
        }
        if (document.body.contains(scriptCoco)) {
            document.body.removeChild(scriptCoco);
        }
    };
}, []);


  const handleMouseEnter = (e, component) => {
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
    }
    setHoveredInfo({ id: component.id, type: component.type });
  };

  const handleMouseLeave = () => {
    // This timeout prevents the info panel from flickering when moving the mouse quickly over component borders.
    leaveTimeoutRef.current = setTimeout(() => {
      setHoveredInfo(null);
    }, 100); 
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setBlueprint(url);

    if (file.type.startsWith('image/')) {
        const img = new Image();
        img.src = url;
        mediaRef.current = img;
    } else if (file.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.src = url;
        video.muted = true;
        video.playsInline = true;
        mediaRef.current = video;
    }
  };

  // --- AI Layout Generation ---
  const handleGenerateLayout = async () => {
    if (!blueprint || !mediaRef.current) {
      alert("Please upload a blueprint image or video first.");
      return;
    }
    
    if (typeof cocoSsd === 'undefined' || typeof tf === 'undefined') {
      alert("AI models are still loading. Please wait a moment and try again.");
      return;
    }

    setIsGeneratingLayout(true);
    try {
      let loadedModel = model;
      if (!loadedModel) {
        setIsModelLoading(true);
        loadedModel = await cocoSsd.load();
        setModel(loadedModel);
        setIsModelLoading(false);
      }
      
      const mediaElement = mediaRef.current;
      await new Promise(resolve => {
        if (mediaElement.tagName === 'IMG' && mediaElement.complete) {
          resolve();
        } else if (mediaElement.tagName === 'VIDEO' && mediaElement.readyState >= 2) {
          resolve();
        } else {
          mediaElement.onload = resolve;
          mediaElement.onloadeddata = resolve;
        }
      });

      const predictions = await loadedModel.detect(mediaElement);

      const newComponents = [];
      const mediaWidth = mediaElement.naturalWidth || mediaElement.videoWidth;
      const mediaHeight = mediaElement.naturalHeight || mediaElement.videoHeight;
      const scaleX = viewBox.width / mediaWidth;
      const scaleY = viewBox.height / mediaHeight;

      predictions.forEach((prediction, index) => {
        const [x, y, width, height] = prediction.bbox;
        const scaledX = x * scaleX;
        const scaledY = y * scaleY;
        const scaledWidth = Math.max(20, width * scaleX); // Ensure minimum size
        const scaledHeight = Math.max(20, height * scaleY);
        let component;

        if (prediction.class === 'person') {
          component = { id: `PICK-${index+1}`, type: 'machine', position: { x: scaledX, y: scaledY }, status: 'Idle', data: {}, size: { w: scaledWidth, h: scaledHeight }, pipelineStage: 'Logistics' };
        } else if (prediction.class === 'truck') {
          component = { id: `SHIP-${index+1}`, type: 'machine', position: { x: scaledX, y: scaledY }, status: 'Idle', data: {}, size: { w: scaledWidth, h: scaledHeight }, pipelineStage: 'Shipping' };
        } else if (width > height * 3) { // Heuristic for conveyors
          component = { id: `CV-AI-${index+1}`, type: 'conveyor', position: { x: scaledX, y: scaledY }, size: { w: scaledWidth, h: scaledHeight }, status: 'Idle', data: { throughput: 0 }, pipelineStage: 'Transport', displayFields: { throughput: true } };
        } else {
          component = { id: `MACHINE-${index+1}`, type: 'machine', position: { x: scaledX, y: scaledY }, status: 'Idle', data: { temperature: 40, pressure: 800, output: 0 }, size: { w: scaledWidth, h: scaledHeight }, pipelineStage: 'Processing', displayFields: { temperature: true, pressure: true, output: true } };
        }
        newComponents.push(component);
      });
      
      setComponents(newComponents);
      setViewBox({ x: 0, y: 0, width: 900, height: 500 });

    } catch (error) {
      console.error("Error generating AI layout:", error);
      alert("Could not generate layout. The AI model may not be supported in your browser, or there was a network issue.");
    } finally {
      setIsGeneratingLayout(false);
      setIsModelLoading(false);
    }
  };


  // --- Placement and Dragging Logic ---

  const getSVGPoint = (e) => {
    if (svgRef.current) {
      const point = svgRef.current.createSVGPoint();
      point.x = e.clientX;
      point.y = e.clientY;
      const CTM = svgRef.current.getScreenCTM().inverse();
      return point.matrixTransform(CTM);
    }
    return { x: 0, y: 0 };
  };

  const handleComponentMouseDown = (e, componentId) => {
    e.stopPropagation(); // Stop event from bubbling up to SVG for panning.
    
    const component = components.find(c => c.id === componentId);
    if (!component) return;

    // Select the component and prepare for dragging
    setSelectedComponent({ id: component.id, type: component.type });

    const point = getSVGPoint(e);
    setDraggingInfo({
      id: componentId,
      offset: {
        x: point.x - component.position.x,
        y: point.y - component.position.y,
      }
    });
  };

  const handleResizeMouseDown = (e, id, handle) => {
    e.stopPropagation();
    setResizingInfo({ id, handle });
  };

  const handleSvgMouseMove = (e) => {
    if (resizingInfo.id) {
        e.preventDefault();
        const point = getSVGPoint(e);
        setComponents(prev => prev.map(c => {
            if (c.id === resizingInfo.id) {
                const newComp = { ...c, size: { ...c.size }, position: { ...c.position } };
                const { handle } = resizingInfo;
                if (handle.includes('right')) {
                    newComp.size.w = Math.max(20, point.x - newComp.position.x);
                }
                if (handle.includes('bottom')) {
                    newComp.size.h = Math.max(20, point.y - newComp.position.y);
                }
                if (handle.includes('left')) {
                    const rightEdge = newComp.position.x + newComp.size.w;
                    newComp.size.w = Math.max(20, rightEdge - point.x);
                    newComp.position.x = point.x;
                }
                if (handle.includes('top')) {
                    const bottomEdge = newComp.position.y + newComp.size.h;
                    newComp.size.h = Math.max(20, bottomEdge - point.y);
                    newComp.position.y = point.y;
                }
                return newComp;
            }
            return c;
        }));
        return;
    }

    // Handle component dragging
    if (draggingInfo.id) {
        e.preventDefault();
        const point = getSVGPoint(e);
        setComponents(prev => prev.map(c =>
          c.id === draggingInfo.id
            ? { ...c, position: { x: point.x - draggingInfo.offset.x, y: point.y - draggingInfo.offset.y } }
            : c
        ));
        return;
    }

    // Handle panning
    if (isPanning && svgRef.current) {
        e.preventDefault();
        const scaleX = viewBox.width / svgRef.current.clientWidth;
        const scaleY = viewBox.height / svgRef.current.clientHeight;
        const dx = (e.clientX - panStartPoint.x) * scaleX;
        const dy = (e.clientY - panStartPoint.y) * scaleY;
        setViewBox(prev => ({ ...prev, x: prev.x - dx, y: prev.y - dy }));
        setPanStartPoint({ x: e.clientX, y: e.clientY });
    }
  };
  
  const handleSvgMouseUp = () => {
    setDraggingInfo({ id: null, offset: { x: 0, y: 0 } });
    setIsPanning(false);
    setResizingInfo({ id: null, handle: null });
  };
  
  const handleSvgMouseDown = (e) => {
    // Deselect component if clicking on SVG background in placement mode
    if (isPlacementMode && !e.target.closest('g')) {
        setSelectedComponent(null);
    }
    // Don't pan if in placement mode or clicking on a component
    if (isPlacementMode || e.target.closest('g')) {
        return;
    }
    e.preventDefault();
    setIsPanning(true);
    setPanStartPoint({ x: e.clientX, y: e.clientY });
  };
  
  const handleSvgClick = (e) => {
    if (!isPlacementMode || draggingInfo.id || !newMachineId.trim()) return;

    // Prevents adding machine when clicking on an existing one
    if (e.target.tagName !== 'svg' && e.target.tagName !== 'rect' && e.target.tagName !== 'image') return;

    const point = getSVGPoint(e);
    const newMachine = {
      id: newMachineId.trim(),
      type: 'machine',
      position: { x: point.x - 25, y: point.y - 25 }, // Center the machine on cursor
      status: 'Idle',
      size: { w: 50, h: 50 },
      data: { temperature: 40, pressure: 800, output: 0 },
      pipelineStage: 'Unassigned',
      displayFields: { temperature: true, pressure: true, output: true }
    };
    setComponents([...components, newMachine]);
    setNewMachineId(""); // Clear input after adding
  };


  // Simulate live data stream
  const simulateDataStream = useCallback(() => {
    if (!isSimModeOn) return;
    
    setComponents(prevComponents => {
      return prevComponents.map(c => {
        if (c.type === 'machine' && c.data.temperature) {
          let { temperature, pressure, output } = c.data;
          let status = c.status;
          temperature += (Math.random() - 0.5) * 2;
          pressure += (Math.random() - 0.5) * 10;
          if (status === 'Running') output += (Math.random() - 0.4) * 5;
          else output = 0;
          
          const anomalyChance = 0.005;
          if (Math.random() < anomalyChance && !alertRef.current && c.id.startsWith('CNC')) {
              const newTemp = temperature + 50;
              setAlert({ id: c.id, message: `Machine ${c.id} temperature spiked to ${newTemp.toFixed(1)}°C!` });
              return { ...c, status: 'Error', data: { ...c.data, temperature: newTemp } };
          }
          if (status === 'Error' && Math.random() < 0.1) {
              status = 'Running';
              temperature = 80;
          }
          temperature = Math.max(20, Math.min(temperature, 120));
          pressure = Math.max(500, Math.min(pressure, 2000));
          output = Math.max(0, output);
          return { ...c, status, data: { temperature, pressure, output } };
        } 
        else if (c.type === 'conveyor') {
          let { throughput } = c.data;
          if (c.status === 'Running') {
              throughput += (Math.random() - 0.5) * 20;
              throughput = Math.max(100, Math.min(throughput, 1000));
          } else {
              throughput = 0;
          }
          return { ...c, data: { throughput } };
        }
        return c;
      });
    });
  }, [isSimModeOn]);

  useEffect(() => {
    const intervalId = setInterval(simulateDataStream, 1500);
    return () => clearInterval(intervalId);
  }, [simulateDataStream]);
  
   const handleComponentClickInPlacement = (e, id, type) => {
     e.stopPropagation(); // Prevent svg click from firing
     setSelectedComponent({id, type});
   };

   const handleDeleteComponent = () => {
     if (selectedComponent) {
       setComponents(prev => prev.filter(c => c.id !== selectedComponent.id));
       setSelectedComponent(null);
     }
   };
  
  const handleUpdateComponent = (id, updatedData) => {
    setComponents(prev => prev.map(c => c.id === id ? { ...c, ...updatedData } : c));
  };

  const hoveredComponent = useMemo(() => {
    if (!hoveredInfo) return null;
    return components.find(c => c.id === hoveredInfo.id);
  }, [hoveredInfo, components]);

  const selectedComponentData = useMemo(() => {
      if (!selectedComponent) return null;
      return components.find(c => c.id === selectedComponent.id);
  }, [selectedComponent, components]);


  return (
    <div className="bg-gray-900 text-gray-100 min-h-screen flex flex-col font-sans">
      <header className="bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 shadow-md flex justify-between items-center">
        <h1 className="text-2xl font-bold text-center text-cyan-400">Factory Floor Digital Twin</h1>
        <div className="flex items-center space-x-4">
            <a 
                href="/report.html" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors text-sm"
            >
                📊 Performance Report
            </a>
            <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-300">Sim Mode</span>
                <label htmlFor="sim-toggle" className="flex items-center cursor-pointer">
                    <div className="relative">
                        <input type="checkbox" id="sim-toggle" className="sr-only" checked={isSimModeOn} onChange={() => setIsSimModeOn(!isSimModeOn)} />
                        <div className="block bg-gray-600 w-14 h-8 rounded-full"></div>
                        <div className="dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition"></div>
                    </div>
                </label>
            </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col md:flex-row p-4 gap-4">
        {/* -- Control Panel -- */}
        <div className="w-full md:w-72 bg-gray-800 p-4 rounded-lg shadow-lg flex-shrink-0">
          <h2 className="text-lg font-semibold mb-4 border-b border-gray-600 pb-2">Controls</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="blueprint-upload" className="block text-sm font-medium text-gray-300 mb-2">
                Upload Blueprint (Image/Video)
              </label>
              <input
                id="blueprint-upload"
                type="file"
                accept="image/png, image/jpeg, image/svg+xml, video/mp4"
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-cyan-500 file:text-white hover:file:bg-cyan-600 cursor-pointer"
              />
            </div>
             {blueprint && (
                <div className="space-y-2">
                    <button 
                        onClick={handleGenerateLayout}
                        disabled={isGeneratingLayout || isModelLoading}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >
                        {isModelLoading ? 'Loading AI Model...' : isGeneratingLayout ? 'Analyzing...' : 'Generate Layout from Media'}
                    </button>
                    <p className="text-xs text-gray-400 mt-2">
                        Uses a pre-trained AI to detect objects. Accuracy may vary. Best for simple, clear layouts.
                    </p>
                </div>
             )}
          </div>

          {/* Placement Mode Controls */}
          <div className="mt-6 pt-4 border-t border-gray-600">
            <h3 className="font-semibold mb-2">Layout</h3>
            <button
                onClick={() => {
                    setIsPlacementMode(!isPlacementMode);
                    setSelectedComponent(null); // Deselect on mode change
                }}
                className={`w-full py-2 px-4 rounded-md text-sm font-semibold transition-colors ${isPlacementMode ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`}
            >
                {isPlacementMode ? 'Exit Placement Mode' : 'Enter Placement Mode'}
            </button>
            {isPlacementMode && !selectedComponentData && (
                 <div className="mt-4 p-3 bg-gray-700/50 rounded-lg">
                    <p className="text-xs text-gray-300 mb-2">Click component to edit, or add a new machine below.</p>
                    <input
                        type="text"
                        value={newMachineId}
                        onChange={(e) => setNewMachineId(e.target.value)}
                        placeholder="New Machine ID"
                        className="w-full bg-gray-800 text-white px-3 py-2 rounded-md text-sm border border-gray-600 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                    />
                 </div>
            )}
            {isPlacementMode && selectedComponentData && (
                <div className="mt-4 p-3 bg-gray-700/50 rounded-lg space-y-3">
                    <h4 className="font-bold text-center text-cyan-400">Editing: {selectedComponentData.id}</h4>
                    <div>
                        <label className="text-xs text-gray-300">Pipeline Stage</label>
                        <input
                            type="text"
                            value={selectedComponentData.pipelineStage || ''}
                            onChange={(e) => handleUpdateComponent(selectedComponentData.id, { pipelineStage: e.target.value })}
                            className="w-full bg-gray-800 text-white px-2 py-1 rounded-md text-sm border border-gray-600"
                         />
                    </div>
                    <div>
                        <label className="text-xs text-gray-300">Visible Fields</label>
                        <div className="space-y-1 mt-1">
                            {Object.keys(selectedComponentData.displayFields || {}).map(field => (
                                <label key={field} className="flex items-center text-sm">
                                    <input
                                        type="checkbox"
                                        checked={selectedComponentData.displayFields[field]}
                                        onChange={(e) => handleUpdateComponent(selectedComponentData.id, { 
                                            displayFields: { ...selectedComponentData.displayFields, [field]: e.target.checked }
                                        })}
                                        className="w-4 h-4 text-cyan-600 bg-gray-700 border-gray-600 rounded"
                                    />
                                    <span className="ml-2 capitalize">{field}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                     <button onClick={handleDeleteComponent} className="w-full mt-2 py-1 px-2 rounded-md text-sm bg-red-600 hover:bg-red-700 text-white">
                        Delete Component
                    </button>
                </div>
            )}
          </div>

          {/* Component Details Panel */}
           <div className="mt-6 pt-4 border-t border-gray-600">
                <h3 className="font-semibold mb-2">Component Details</h3>
                <div className="space-y-2 text-sm bg-gray-700/50 p-3 rounded-lg min-h-[160px]">
                    {hoveredComponent ? (
                        <>
                            <p><span className="font-semibold text-gray-300">ID:</span> {hoveredComponent.id}</p>
                            <p><span className="font-semibold text-gray-300">Stage:</span> {hoveredComponent.pipelineStage}</p>
                            <p className="flex items-center"><span className="font-semibold text-gray-300 mr-2">Status:</span> <span className={`font-bold ${
                                hoveredComponent.status === 'Running' ? (hoveredComponent.type === 'conveyor' ? 'text-blue-400' : 'text-green-400') : 
                                hoveredComponent.status === 'Idle' ? 'text-yellow-400' : 'text-red-400'
                            }`}>{hoveredComponent.status}</span></p>
                            
                            {hoveredComponent.type === 'machine' && hoveredComponent.displayFields?.temperature && <p><span className="font-semibold text-gray-300">Temp:</span> {hoveredComponent.data.temperature?.toFixed(1)} °C</p>}
                            {hoveredComponent.type === 'machine' && hoveredComponent.displayFields?.pressure && <p><span className="font-semibold text-gray-300">Pressure:</span> {hoveredComponent.data.pressure?.toFixed(1)} psi</p>}
                            {hoveredComponent.type === 'machine' && hoveredComponent.displayFields?.output && <p><span className="font-semibold text-gray-300">Output:</span> {hoveredComponent.data.output?.toFixed(0)} units/hr</p>}
                            {hoveredComponent.type === 'conveyor' && hoveredComponent.displayFields?.throughput && <p><span className="font-semibold text-gray-300">Throughput:</span> {hoveredComponent.data.throughput?.toFixed(0)} units/hr</p>}
                        </>
                    ) : (
                         <div className="text-sm text-gray-400 italic flex items-center justify-center h-full">
                            Hover over a component to see details.
                        </div>
                    )}
                </div>
            </div>

          <div className="mt-6 pt-4 border-t border-gray-600">
             <h3 className="font-semibold mb-2">Component Key</h3>
             <ul className="space-y-1 text-sm text-gray-300">
                <li><strong>CNC/MOLD:</strong> Production machines.</li>
                <li><strong>SHIP:</strong> Shipping containers.</li>
                <li><strong>PICK:</strong> Order picker units.</li>
                <li><strong>CV:</strong> Conveyor belts.</li>
             </ul>
             <h4 className="font-semibold mt-3 mb-1 text-xs text-gray-400">STATUS COLORS</h4>
             <ul className="space-y-1 text-sm">
                 <li className="flex items-center"><span className="h-3 w-3 rounded-full bg-green-500 mr-2"></span> Running</li>
                 <li className="flex items-center"><span className="h-3 w-3 rounded-full bg-blue-500 mr-2"></span> Conveyor On</li>
                 <li className="flex items-center"><span className="h-3 w-3 rounded-full bg-yellow-500 mr-2"></span> Idle</li>
                 <li className="flex items-center"><span className="h-3 w-3 rounded-full bg-red-500 mr-2"></span> Error</li>
             </ul>
          </div>
        </div>

        {/* -- Factory View -- */}
        <div className="flex-grow bg-gray-800 rounded-lg shadow-lg p-2 relative overflow-hidden">
            <div className="w-full h-full bg-grid-pattern relative">
                 <svg 
                     ref={svgRef}
                     width="100%" 
                     height="100%" 
                     className={`absolute inset-0 ${!isPlacementMode && isPanning ? 'cursor-grabbing' : ''} ${!isPlacementMode && !isPanning ? 'cursor-grab' : ''}`}
                     onClick={handleSvgClick}
                     onMouseDown={handleSvgMouseDown}
                     onMouseMove={handleSvgMouseMove}
                     onMouseUp={handleSvgMouseUp}
                     onMouseLeave={handleSvgMouseUp} // Stop dragging/panning if mouse leaves SVG
                     viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
                 >
                    {/* Background Blueprint */}
                    {blueprint ? (
                    <image href={blueprint} x="0" y="0" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" />
                    ) : (
                     <rect width="100%" height="100%" fill="transparent" />
                    )}
                    
                     {/* Components */}
                     {components.map(c => {
                         if (c.type === 'conveyor') {
                            return <Conveyor
                                 key={c.id}
                                 conveyor={c}
                                 onMouseEnter={handleMouseEnter}
                                 onMouseLeave={handleMouseLeave}
                                 onClick={handleComponentClickInPlacement}
                                 onMouseDown={handleComponentMouseDown}
                                 isPlacementMode={isPlacementMode}
                                 isSelected={selectedComponent?.id === c.id}
                                 onResizeStart={handleResizeMouseDown}
                             />
                         }
                         if (c.type === 'machine') {
                             return <Machine
                                 key={c.id}
                                 machine={c}
                                 onMouseEnter={handleMouseEnter}
                                 onMouseLeave={handleMouseLeave}
                                 onClick={handleComponentClickInPlacement}
                                 onMouseDown={handleComponentMouseDown}
                                 isPlacementMode={isPlacementMode}
                                 isSelected={selectedComponent?.id === c.id}
                                 onResizeStart={handleResizeMouseDown}
                             />
                         }
                         return null;
                     })}
                </svg>
            </div>
        </div>
      </main>
      
      <AlertPopup alert={alert} onClose={() => setAlert(null)} />

      <style>{`
        #sim-toggle:checked ~ .dot {
            transform: translateX(100%);
            background-color: #10B981;
        }
         .bg-grid-pattern {
             background-image:
                 linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                 linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
             background-size: 20px 20px;
         }
        @keyframes fade-in-down {
            0% {
                opacity: 0;
                transform: translateY(-10px);
            }
            100% {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .animate-fade-in-down {
            animation: fade-in-down 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

