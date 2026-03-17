import { useState, useCallback, type DragEvent } from 'react'
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Node,
  BackgroundVariant,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { v4 as uuidv4 } from 'uuid'

import NodePanel from './NodePanel'
import SkillNode from './SkillNode'
import { exporter } from '../utils/exporter'

const nodeTypes = {
  skill: SkillNode,
}

const initialNodes: Node[] = [
  {
    id: '1',
    type: 'skill',
    position: { x: 250, y: 50 },
    data: { type: 'trigger', label: 'On Command', config: { command: 'hello' } },
  },
  {
    id: '2',
    type: 'skill',
    position: { x: 100, y: 200 },
    data: { type: 'action', label: 'Run Tool', config: { tool: 'exec', command: 'echo hello' } },
  },
  {
    id: '3',
    type: 'skill',
    position: { x: 400, y: 200 },
    data: { type: 'condition', label: 'Check', config: { expression: 'success' } },
  },
]

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e1-3', source: '1', target: '3', animated: true },
]

export default function FlowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  )

  const onDragOver = useCallback((event: DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: DragEvent) => {
      event.preventDefault()
      const type = event.dataTransfer.getData('application/reactflow')
      if (!type) return

      const position = {
        x: event.clientX - 300,
        y: event.clientY - 50,
      }
      const newNode: Node = {
        id: uuidv4(),
        type: 'skill',
        position,
        data: { type, label: getDefaultLabel(type), config: {} },
      }
      setNodes((nds) => nds.concat(newNode))
    },
    [setNodes],
  )

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node)
  }, [])

  const updateNodeConfig = useCallback((config: Record<string, string>) => {
    if (selectedNode) {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === selectedNode.id
            ? { ...node, data: { ...node.data, config: { ...(node.data as any).config, ...config } } }
            : node,
        ),
      )
    }
  }, [selectedNode, setNodes])

  const handleExport = useCallback(() => {
    const skillMd = exporter.generateSkillMd(nodes, edges)
    return skillMd
  }, [nodes, edges])

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <NodePanel />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '10px', display: 'flex', gap: '10px', borderBottom: '1px solid #ddd' }}>
          <button onClick={() => setShowPreview(true)}>Preview SKILL.md</button>
          <button onClick={() => {
            const md = handleExport()
            const blob = new Blob([md], { type: 'text/markdown' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'SKILL.md'
            a.click()
          }}>Export</button>
        </div>
        <div style={{ flex: 1 }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Controls />
            <MiniMap />
            <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          </ReactFlow>
        </div>
      </div>
      
      {selectedNode && (
        <div style={{ width: '300px', padding: '20px', borderLeft: '1px solid #ddd' }}>
          <h3>Configure: {(selectedNode.data as any).label}</h3>
          <NodeConfigForm 
            nodeType={(selectedNode.data as any).type}
            config={(selectedNode.data as any).config}
            onUpdate={updateNodeConfig}
          />
          <button onClick={() => setSelectedNode(null)} style={{ marginTop: '20px' }}>Close</button>
        </div>
      )}

      {showPreview && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', padding: '20px', maxWidth: '800px', maxHeight: '80vh', overflow: 'auto' }}>
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '12px' }}>{handleExport()}</pre>
            <button onClick={() => setShowPreview(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}

function getDefaultLabel(type: string): string {
  const labels: Record<string, string> = {
    trigger: 'New Trigger',
    action: 'New Action',
    condition: 'New Condition',
    loop: 'New Loop',
  }
  return labels[type] || 'Node'
}

function NodeConfigForm({ nodeType, config, onUpdate }: { 
  nodeType: string, 
  config: Record<string, string>,
  onUpdate: (config: Record<string, string>) => void 
}) {
  const [localConfig, setLocalConfig] = useState(config)

  const fields: Record<string, string[]> = {
    trigger: ['command', 'description'],
    action: ['command', 'tool'],
    condition: ['expression', 'trueLabel', 'falseLabel'],
    loop: ['collection', 'itemName'],
  }

  const nodeFields = fields[nodeType] || []

  return (
    <div>
      {nodeFields.map(field => (
        <div key={field} style={{ marginBottom: '10px' }}>
          <label style={{ display: 'block', marginBottom: '4px' }}>{field}</label>
          <input
            type="text"
            value={localConfig[field] || ''}
            onChange={(e) => setLocalConfig({ ...localConfig, [field]: e.target.value })}
            onBlur={() => onUpdate(localConfig)}
            style={{ width: '100%', padding: '6px' }}
          />
        </div>
      ))}
    </div>
  )
}
