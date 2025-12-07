import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Plus, Settings, Database, Zap, Server, Activity, FileText, GitBranch, Play, Pause, Trash2, Download, Upload, Search, Filter, AlertCircle, CheckCircle, Clock, Code, Box, Link2, Eye, EyeOff, Maximize2, Minimize2, Save, Copy, BarChart3, Terminal, Layers, Share2, Lock, Unlock } from 'lucide-react';

type NodeType = 'api-gateway' | 'service' | 'database' | 'cache' | 'queue' | 'storage';

type NodeConfig =
  | { port: number; replicas: number }
  | { port: number }
  | { host: string }
  | { brokers: number };

type Node = {
  id: string;
  type: NodeType;
  name: string;
  x: number;
  y: number;
  status: string;
  ports: { input: number; output: number };
  config: NodeConfig;
};

const MicroservicesManager = () => {
  const [activeTab, setActiveTab] = useState('architecture');
  const [nodes, setNodes] = useState<Node[]>([
    { id: '1', type: 'api-gateway', name: 'API Gateway', x: 200, y: 150, status: 'running', ports: { input: 1, output: 3 }, config: { port: 8080, replicas: 3 } },
    { id: '2', type: 'service', name: 'User Service', x: 500, y: 100, status: 'running', ports: { input: 2, output: 2 }, config: { port: 8081 } },
    { id: '3', type: 'service', name: 'Order Service', x: 500, y: 250, status: 'running', ports: { input: 2, output: 2 }, config: { port: 8082 } },
    { id: '4', type: 'database', name: 'PostgreSQL', x: 850, y: 100, status: 'running', ports: { input: 2, output: 0 }, config: { host: 'localhost:5432' } },
    { id: '5', type: 'cache', name: 'Redis Cache', x: 850, y: 250, status: 'running', ports: { input: 2, output: 0 }, config: { host: 'localhost:6379' } },
    { id: '6', type: 'queue', name: 'Kafka', x: 850, y: 400, status: 'running', ports: { input: 1, output: 2 }, config: { brokers: 3 } },
  ]);
  const [connections, setConnections] = useState([
    { id: 'c1', from: '1', to: '2', fromPort: 0, toPort: 0, type: 'http' },
    { id: 'c2', from: '1', to: '3', fromPort: 1, toPort: 0, type: 'http' },
    { id: 'c3', from: '2', to: '4', fromPort: 0, toPort: 0, type: 'sql' },
    { id: 'c4', from: '3', to: '4', fromPort: 0, toPort: 1, type: 'sql' },
    { id: 'c5', from: '2', to: '5', fromPort: 1, toPort: 0, type: 'redis' },
    { id: 'c6', from: '3', to: '6', fromPort: 1, toPort: 0, type: 'kafka' },
  ]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [dragging, setDragging] = useState(null);
  const [connecting, setConnecting] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);
  const [logs, setLogs] = useState([
    { time: '10:23:45', service: 'API Gateway', level: 'info', message: 'Request received from client' },
    { time: '10:23:46', service: 'User Service', level: 'info', message: 'Processing user authentication' },
    { time: '10:23:47', service: 'PostgreSQL', level: 'warn', message: 'Query took 245ms' },
    { time: '10:23:48', service: 'Redis Cache', level: 'info', message: 'Cache hit for user:123' },
  ]);
  const canvasRef = useRef(null);

  const nodeTypes = {
    'api-gateway': { icon: Share2, color: 'from-purple-500 to-purple-700', borderColor: 'border-purple-400', label: 'API Gateway' },
    'service': { icon: Server, color: 'from-blue-500 to-blue-700', borderColor: 'border-blue-400', label: 'Microservice' },
    'database': { icon: Database, color: 'from-green-500 to-green-700', borderColor: 'border-green-400', label: 'Database' },
    'cache': { icon: Zap, color: 'from-yellow-500 to-yellow-700', borderColor: 'border-yellow-400', label: 'Cache' },
    'queue': { icon: GitBranch, color: 'from-pink-500 to-pink-700', borderColor: 'border-pink-400', label: 'Message Queue' },
    'storage': { icon: Box, color: 'from-indigo-500 to-indigo-700', borderColor: 'border-indigo-400', label: 'Storage' },
  };

  const metrics = {
    totalServices: nodes.filter(n => n.type === 'service' || n.type === 'api-gateway').length,
    runningServices: nodes.filter(n => (n.type === 'service' || n.type === 'api-gateway') && n.status === 'running').length,
    totalRequests: '1.2M',
    avgLatency: '45ms',
    errorRate: '0.02%',
  };

  const handleMouseDown = (e, nodeId) => {
    e.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    const rect = canvasRef.current.getBoundingClientRect();
    setDragging(nodeId);
    setSelectedNode(node);
    setDragOffset({
      x: (e.clientX - rect.left) / zoom - node.x,
      y: (e.clientY - rect.top) / zoom - node.y,
    });
  };

  const handleMouseMove = useCallback((e) => {
    if (dragging) {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / zoom - dragOffset.x;
      const y = (e.clientY - rect.top) / zoom - dragOffset.y;
      
      setNodes(prev => prev.map(node => 
        node.id === dragging ? { ...node, x, y } : node
      ));
    }
  }, [dragging, dragOffset, zoom]);

  const handleMouseUp = () => {
    setDragging(null);
    setConnecting(null);
  };

  const addNode = (type: NodeType) => {
    const getDefaultConfig = (nodeType: NodeType): NodeConfig => {
      switch (nodeType) {
        case 'api-gateway':
          return { port: 8080, replicas: 1 };
        case 'service':
          return { port: 8081 };
        case 'database':
          return { host: 'localhost:5432' };
        case 'cache':
          return { host: 'localhost:6379' };
        case 'queue':
          return { brokers: 1 };
        case 'storage':
          return { host: 'localhost' };
      }
    };

    const newNode: Node = {
      id: Date.now().toString(),
      type,
      name: `${nodeTypes[type].label} ${nodes.filter(n => n.type === type).length + 1}`,
      x: 250 + Math.random() * 300,
      y: 200 + Math.random() * 300,
      status: 'stopped',
      ports: { input: 2, output: 2 },
      config: getDefaultConfig(type),
    };
    setNodes([...nodes, newNode]);
  };

  const deleteNode = (nodeId) => {
    setNodes(nodes.filter(n => n.id !== nodeId));
    setConnections(connections.filter(c => c.from !== nodeId && c.to !== nodeId));
    if (selectedNode?.id === nodeId) setSelectedNode(null);
  };

  const deleteConnection = (connId) => {
    setConnections(connections.filter(c => c.id !== connId));
    setSelectedConnection(null);
  };

  const startConnection = (nodeId, portIndex, isOutput) => {
    setConnecting({ nodeId, portIndex, isOutput });
  };

  const completeConnection = (targetNodeId, targetPort) => {
    if (connecting && connecting.nodeId !== targetNodeId) {
      const newConn = {
        id: `c${Date.now()}`,
        from: connecting.isOutput ? connecting.nodeId : targetNodeId,
        to: connecting.isOutput ? targetNodeId : connecting.nodeId,
        fromPort: connecting.isOutput ? connecting.portIndex : targetPort,
        toPort: connecting.isOutput ? targetPort : connecting.portIndex,
        type: 'data',
      };
      setConnections([...connections, newConn]);
    }
    setConnecting(null);
  };

  const toggleNodeStatus = (nodeId) => {
    setNodes(nodes.map(n => 
      n.id === nodeId 
        ? { ...n, status: n.status === 'running' ? 'stopped' : 'running' } 
        : n
    ));
  };

  const renderNode = (node) => {
    const NodeIcon = nodeTypes[node.type].icon;
    const isSelected = selectedNode?.id === node.id;
    
    return (
      <div
        key={node.id}
        className="absolute"
        style={{ 
          left: node.x, 
          top: node.y,
          transform: `scale(${zoom})`,
          transformOrigin: 'top left',
        }}
      >
        <div 
          className={`relative bg-gradient-to-br ${nodeTypes[node.type].color} rounded-xl shadow-2xl border-2 ${
            isSelected ? nodeTypes[node.type].borderColor : 'border-transparent'
          } transition-all duration-200 hover:shadow-3xl cursor-move group`}
          onMouseDown={(e) => handleMouseDown(e, node.id)}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedNode(node);
          }}
        >
          {/* Input Ports */}
          <div className="absolute -left-2 top-1/2 -translate-y-1/2 flex flex-col gap-2">
            {Array.from({ length: node.ports.input }).map((_, i) => (
              <div
                key={`in-${i}`}
                className="w-4 h-4 bg-gray-900 border-2 border-white rounded-full cursor-pointer hover:scale-125 transition-transform"
                onClick={(e) => {
                  e.stopPropagation();
                  if (connecting?.isOutput) {
                    completeConnection(node.id, i);
                  }
                }}
              />
            ))}
          </div>

          {/* Output Ports */}
          <div className="absolute -right-2 top-1/2 -translate-y-1/2 flex flex-col gap-2">
            {Array.from({ length: node.ports.output }).map((_, i) => (
              <div
                key={`out-${i}`}
                className="w-4 h-4 bg-gray-900 border-2 border-white rounded-full cursor-pointer hover:scale-125 transition-transform"
                onClick={(e) => {
                  e.stopPropagation();
                  startConnection(node.id, i, true);
                }}
              />
            ))}
          </div>

          <div className="p-4 w-56">
            {/* Header */}
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-white/20 backdrop-blur-sm p-2.5 rounded-lg">
                <NodeIcon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-sm truncate">{node.name}</h3>
                <p className="text-xs text-white/70">{nodeTypes[node.type].label}</p>
              </div>
            </div>

            {/* Status Bar */}
            <div className="bg-black/20 rounded-lg p-2 mb-2">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    node.status === 'running' ? 'bg-green-400 animate-pulse' : 
                    node.status === 'error' ? 'bg-red-400' : 'bg-gray-400'
                  }`} />
                  <span className="text-xs text-white/90 font-medium capitalize">{node.status}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleNodeStatus(node.id);
                  }}
                  className="text-white/70 hover:text-white transition-colors"
                >
                  {node.status === 'running' ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
              </div>
              {node.status === 'running' && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-white/70">
                    <span>CPU</span>
                    <span>{Math.floor(Math.random() * 60 + 20)}%</span>
                  </div>
                  <div className="w-full bg-black/30 rounded-full h-1">
                    <div 
                      className="bg-white/90 h-1 rounded-full" 
                      style={{ width: `${Math.floor(Math.random() * 60 + 20)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                className="flex-1 bg-white/10 hover:bg-white/20 text-white text-xs py-1.5 rounded transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedNode(node);
                }}
              >
                <Settings className="w-3 h-3 mx-auto" />
              </button>
              <button 
                className="flex-1 bg-white/10 hover:bg-white/20 text-white text-xs py-1.5 rounded transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <Activity className="w-3 h-3 mx-auto" />
              </button>
              <button 
                className="flex-1 bg-red-500/80 hover:bg-red-500 text-white text-xs py-1.5 rounded transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNode(node.id);
                }}
              >
                <Trash2 className="w-3 h-3 mx-auto" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderConnections = () => {
    return connections.map((conn) => {
      const fromNode = nodes.find(n => n.id === conn.from);
      const toNode = nodes.find(n => n.id === conn.to);
      if (!fromNode || !toNode) {
        const x1 = (fromNode.x + 224) * zoom;
        const y1 = (fromNode.y + 60) * zoom;
        const x2 = (toNode.x) * zoom;
        const y2 = (toNode.y + 60) * zoom;
        
        const midX = (x1 + x2) / 2;
        const path = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
        
        const isSelected = selectedConnection?.id === conn.id;

        return (
          <g key={conn.id}>
            <path
              d={path}
              stroke={isSelected ? '#60A5FA' : '#4B5563'}
              strokeWidth={isSelected ? '3' : '2'}
              fill="none"
              className="cursor-pointer hover:stroke-blue-400 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedConnection(conn);
              }}
            />
            <path
              d={path}
              stroke="transparent"
              strokeWidth="12"
              fill="none"
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedConnection(conn);
              }}
            />
            {/* Animated flow */}
            {fromNode.status === 'running' && toNode.status === 'running' && (
              <circle r="4" fill="#60A5FA">
                <animateMotion dur="2s" repeatCount="indefinite" path={path} />
              </circle>
            )}
          </g>
        );
      }
      return null;
    });
  };

  return (
    <div className="flex h-screen bg-gray-950 text-white overflow-hidden">
      {/* Left Sidebar */}
      <div className="w-72 bg-gray-900 border-r border-gray-800 flex flex-col shadow-xl">
        <div className="p-5 border-b border-gray-800">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold">MicroFlow</h1>
              <p className="text-xs text-gray-400">Orchestration Platform</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="p-3 border-b border-gray-800">
          <div className="flex gap-1 bg-gray-800 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('architecture')}
              className={`flex-1 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                activeTab === 'architecture' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              Architecture
            </button>
            <button
              onClick={() => setActiveTab('monitor')}
              className={`flex-1 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                activeTab === 'monitor' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              Monitor
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex-1 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                activeTab === 'logs' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              Logs
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'architecture' && (
            <div className="p-4 space-y-4">
              <div>
                <h2 className="text-sm font-semibold mb-3 text-gray-300 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Components
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(nodeTypes).map(([type, info]) => {
                    const Icon = info.icon;
                    return (
                      <button
                        key={type}
                        onClick={() => addNode(type as NodeType)}
                        className="flex flex-col items-center gap-2 p-3 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg transition-all group"
                      >
                        <div className={`bg-gradient-to-br ${info.color} p-2 rounded-lg group-hover:scale-110 transition-transform`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-xs font-medium text-gray-300">{info.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedNode && (
                <div className="border-t border-gray-800 pt-4">
                  <h2 className="text-sm font-semibold mb-3 text-gray-300 flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Configuration
                  </h2>
                  <div className="space-y-3 bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div>
                      <label className="text-xs text-gray-400 block mb-1.5 font-medium">Service Name</label>
                      <input
                        type="text"
                        value={selectedNode.name}
                        onChange={(e) => {
                          setNodes(nodes.map(n => 
                            n.id === selectedNode.id ? { ...n, name: e.target.value } : n
                          ));
                          setSelectedNode({ ...selectedNode, name: e.target.value });
                        }}
                        className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 block mb-1.5 font-medium">Status</label>
                      <select
                        value={selectedNode.status}
                        onChange={(e) => {
                          setNodes(nodes.map(n => 
                            n.id === selectedNode.id ? { ...n, status: e.target.value } : n
                          ));
                          setSelectedNode({ ...selectedNode, status: e.target.value });
                        }}
                        className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                      >
                        <option value="running">Running</option>
                        <option value="stopped">Stopped</option>
                        <option value="error">Error</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 block mb-1.5 font-medium">Type</label>
                      <input
                        type="text"
                        value={nodeTypes[selectedNode.type].label}
                        disabled
                        className="w-full px-3 py-2 bg-gray-900/50 border border-gray-700 rounded-md text-sm text-gray-500 cursor-not-allowed"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <div>
                        <label className="text-xs text-gray-400 block mb-1.5 font-medium">Input Ports</label>
                        <input
                          type="number"
                          value={selectedNode.ports.input}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setNodes(nodes.map(n => 
                              n.id === selectedNode.id ? { ...n, ports: { ...n.ports, input: val } } : n
                            ));
                            setSelectedNode({ ...selectedNode, ports: { ...selectedNode.ports, input: val } });
                          }}
                          className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                          min="0"
                          max="5"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-400 block mb-1.5 font-medium">Output Ports</label>
                        <input
                          type="number"
                          value={selectedNode.ports.output}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setNodes(nodes.map(n => 
                              n.id === selectedNode.id ? { ...n, ports: { ...n.ports, output: val } } : n
                            ));
                            setSelectedNode({ ...selectedNode, ports: { ...selectedNode.ports, output: val } });
                          }}
                          className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                          min="0"
                          max="5"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedConnection && (
                <div className="border-t border-gray-800 pt-4">
                  <h2 className="text-sm font-semibold mb-3 text-gray-300 flex items-center gap-2">
                    <Link2 className="w-4 h-4" />
                    Connection
                  </h2>
                  <div className="space-y-3 bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div className="text-xs text-gray-400">
                      <div className="mb-2">
                        <span className="font-medium text-gray-300">From:</span> {nodes.find(n => n.id === selectedConnection.from)?.name}
                      </div>
                      <div className="mb-2">
                        <span className="font-medium text-gray-300">To:</span> {nodes.find(n => n.id === selectedConnection.to)?.name}
                      </div>
                      <div>
                        <span className="font-medium text-gray-300">Type:</span> {selectedConnection.type}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteConnection(selectedConnection.id)}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 rounded-md text-xs font-medium transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete Connection
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'monitor' && (
            <div className="p-4 space-y-4">
              <div>
                <h2 className="text-sm font-semibold mb-3 text-gray-300">System Metrics</h2>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div className="text-2xl font-bold text-white">{metrics.runningServices}/{metrics.totalServices}</div>
                    <div className="text-xs text-gray-400">Services Running</div>
                  </div>
                  <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div className="text-2xl font-bold text-white">{metrics.totalRequests}</div>
                    <div className="text-xs text-gray-400">Total Requests</div>
                  </div>
                  <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div className="text-2xl font-bold text-white">{metrics.avgLatency}</div>
                    <div className="text-xs text-gray-400">Avg Latency</div>
                  </div>
                  <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                    <div className="text-2xl font-bold text-white">{metrics.errorRate}</div>
                    <div className="text-xs text-gray-400">Error Rate</div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold mb-3 text-gray-300">Service Health</h2>
                <div className="space-y-2">
                  {nodes.map(node => (
                    <div key={node.id} className="bg-gray-800 rounded-lg p-3 border border-gray-700 hover:border-gray-600 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            node.status === 'running' ? 'bg-green-400 animate-pulse' : 
                            node.status === 'error' ? 'bg-red-400' : 'bg-gray-400'
                          }`} />
                          <span className="text-sm font-medium text-white">{node.name}</span>
                        </div>
                        {node.status === 'running' ? (
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        ) : node.status === 'error' ? (
                          <AlertCircle className="w-4 h-4 text-red-400" />
                        ) : (
                          <Clock className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                      {node.status === 'running' && (
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <div className="text-gray-400">CPU</div>
                            <div className="font-medium text-white">{Math.floor(Math.random() * 60 + 20)}%</div>
                          </div>
                          <div>
                            <div className="text-gray-400">Memory</div>
                            <div className="font-medium text-white">{Math.floor(Math.random() * 70 + 30)}%</div>
                          </div>
                          <div>
                            <div className="text-gray-400">Uptime</div>
                            <div className="font-medium text-white">{Math.floor(Math.random() * 24)}h</div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="p-4 space-y-4">
              <div>
                <h2 className="text-sm font-semibold mb-3 text-gray-300 flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  System Logs
                </h2>
                <div className="bg-gray-950 rounded-lg border border-gray-800 p-3 font-mono text-xs space-y-2 max-h-96 overflow-y-auto">
                  {logs.map((log, idx) => (
                    <div key={idx} className="flex gap-2">
                      <span className="text-gray-500">[{log.time}]</span>
                      <span className={`font-semibold ${
                        log.level === 'error' ? 'text-red-400' :
                        log.level === 'warn' ? 'text-yellow-400' :
                        'text-blue-400'
                      }`}>{log.level.toUpperCase()}</span>
                      <span className="text-gray-400">{log.service}:</span>
                      <span className="text-gray-300">{log.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-800 space-y-2">
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 rounded-lg font-semibold text-sm transition-all shadow-lg hover:shadow-xl">
            <Play className="w-4 h-4" />
            Deploy All
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg font-medium text-xs transition-all">
              <Download className="w-4 h-4" />
              Export
            </button>
            <button className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg font-medium text-xs transition-all">
              <Save className="w-4 h-4" />
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Toolbar */}
        <div className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-6">
            <div>
              <h2 className="text-lg font-bold text-white">Architecture Designer</h2>
              <div className="flex items-center gap-4 text-xs text-gray-400 mt-1">
                <span className="flex items-center gap-1">
                  <Server className="w-3 h-3" />
                  {nodes.length} services
                </span>
                <span className="flex items-center gap-1">
                  <Link2 className="w-3 h-3" />
                  {connections.length} connections
                </span>
                <span className="flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  {nodes.filter(n => n.status === 'running').length} running
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-gray-800 rounded-lg p-1 border border-gray-700">
              <button 
                onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
                className="px-3 py-1.5 hover:bg-gray-700 rounded text-sm transition-colors"
              >
                −
              </button>
              <span className="px-3 py-1.5 text-sm font-medium min-w-[60px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button 
                onClick={() => setZoom(Math.min(2, zoom + 0.1))}
                className="px-3 py-1.5 hover:bg-gray-700 rounded text-sm transition-colors"
              >
                +
              </button>
            </div>
            
            <button 
              onClick={() => setShowGrid(!showGrid)}
              className={`p-2.5 rounded-lg transition-colors border ${
                showGrid 
                  ? 'bg-blue-600 border-blue-500 text-white' 
                  : 'bg-gray-800 border-gray-700 hover:bg-gray-750 text-gray-400'
              }`}
              title="Toggle Grid"
            >
              <Box className="w-4 h-4" />
            </button>
            
            <button className="p-2.5 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg transition-colors">
              <Search className="w-4 h-4" />
            </button>
            <button className="p-2.5 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg transition-colors">
              <Filter className="w-4 h-4" />
            </button>
            <button className="p-2.5 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg transition-colors">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Canvas */}
        <div
          ref={canvasRef}
          className="flex-1 relative bg-gray-950 overflow-hidden"
          style={{
            backgroundImage: showGrid ? 'radial-gradient(circle, #1f2937 1px, transparent 1px)' : 'none',
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
            backgroundPosition: `${panOffset.x}px ${panOffset.y}px`,
          }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={() => {
            setSelectedNode(null);
            setSelectedConnection(null);
          }}
        >
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ overflow: 'visible' }}>
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="10"
                refX="9"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 10 3, 0 6" fill="#4B5563" />
              </marker>
            </defs>
            {renderConnections()}
          </svg>
          
          {nodes.map(renderNode)}
          
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="bg-gray-800 rounded-full p-6 mx-auto mb-4 w-24 h-24 flex items-center justify-center">
                  <Layers className="w-12 h-12 text-gray-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-400 mb-2">No Components Yet</h3>
                <p className="text-gray-500 mb-4">Start building your microservices architecture</p>
                <button
                  onClick={() => addNode('api-gateway')}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add API Gateway
                </button>
              </div>
            </div>
          )}

          {connecting && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium">
              Click on a target port to connect
            </div>
          )}
        </div>

        {/* Mini Map */}
        <div className="absolute bottom-6 right-6 w-48 h-32 bg-gray-900/90 backdrop-blur-sm border-2 border-gray-800 rounded-lg overflow-hidden shadow-2xl">
          <div className="relative w-full h-full">
            {nodes.map(node => (
              <div
                key={`mini-${node.id}`}
                className={`absolute w-3 h-3 rounded-sm ${nodeTypes[node.type].color.split(' ')[0].replace('from-', 'bg-')}`}
                style={{
                  left: `${(node.x / 1200) * 100}%`,
                  top: `${(node.y / 800) * 100}%`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MicroservicesManager;