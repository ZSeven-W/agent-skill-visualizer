import { type DragEvent } from 'react'

const nodeTypes = [
  { type: 'trigger', label: 'Trigger', color: '#10b981', icon: '⚡' },
  { type: 'action', label: 'Action', color: '#3b82f6', icon: '⚙️' },
  { type: 'condition', label: 'Condition', color: '#f59e0b', icon: '❓' },
  { type: 'loop', label: 'Loop', color: '#8b5cf6', icon: '🔄' },
]

export default function NodePanel() {
  const onDragStart = (event: DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div style={{ 
      width: '200px', 
      padding: '20px', 
      borderRight: '1px solid #ddd',
      background: '#f9fafb'
    }}>
      <h3 style={{ marginBottom: '20px' }}>Nodes</h3>
      {nodeTypes.map((node) => (
        <div
          key={node.type}
          draggable
          onDragStart={(e) => onDragStart(e, node.type)}
          style={{
            padding: '12px',
            marginBottom: '10px',
            background: 'white',
            borderRadius: '8px',
            cursor: 'grab',
            borderLeft: `4px solid ${node.color}`,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          }}
        >
          <span style={{ marginRight: '8px' }}>{node.icon}</span>
          <strong>{node.label}</strong>
        </div>
      ))}
      <div style={{ marginTop: '40px', fontSize: '12px', color: '#666' }}>
        <p>Drag nodes to the canvas</p>
        <p>Click nodes to configure</p>
        <p>Connect nodes to create flow</p>
      </div>
    </div>
  )
}
