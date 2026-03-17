import { Handle, Position, type NodeProps } from '@xyflow/react'

const nodeColors: Record<string, string> = {
  trigger: '#10b981',
  action: '#3b82f6',
  condition: '#f59e0b',
  loop: '#8b5cf6',
}

const nodeIcons: Record<string, string> = {
  trigger: '⚡',
  action: '⚙️',
  condition: '❓',
  loop: '🔄',
}

interface SkillNodeData {
  type: string
  label: string
  config: Record<string, string>
}

export default function SkillNode({ data, selected }: NodeProps) {
  const nodeData = data as unknown as SkillNodeData
  const color = nodeColors[nodeData.type] || '#6b7280'
  const icon = nodeIcons[nodeData.type] || '●'

  return (
    <div style={{
      padding: '12px 16px',
      borderRadius: '8px',
      background: 'white',
      border: selected ? `2px solid ${color}` : `2px solid ${color}`,
      boxShadow: selected ? `0 0 0 2px ${color}40` : '0 2px 4px rgba(0,0,0,0.1)',
      minWidth: '150px',
    }}>
      <Handle type="target" position={Position.Top} style={{ background: color }} />
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '18px' }}>{icon}</span>
        <div>
          <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{nodeData.label}</div>
          <div style={{ fontSize: '11px', color: '#666', textTransform: 'capitalize' }}>
            {nodeData.type}
          </div>
        </div>
      </div>
      
      {nodeData.config && Object.keys(nodeData.config).length > 0 && (
        <div style={{ marginTop: '8px', fontSize: '10px', color: '#888' }}>
          {Object.entries(nodeData.config).map(([k, v]) => (
            <div key={k}>{k}: {v || '(empty)'}</div>
          ))}
        </div>
      )}
      
      <Handle type="source" position={Position.Bottom} style={{ background: color }} />
    </div>
  )
}
