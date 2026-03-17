import { type Node, type Edge } from '@xyflow/react'

interface SkillNodeData {
  type: string
  label: string
  config: Record<string, string>
}

function getRootNodes(nodes: Node[], edges: Edge[]): Node[] {
  const hasParent = new Set(edges.map(e => e.target))
  return nodes.filter(n => !hasParent.has(n.id))
}

function getChildren(nodeId: string, edges: Edge[]): string[] {
  return edges.filter(e => e.source === nodeId).map(e => e.target)
}

function topologicalSort(nodes: Node[], edges: Edge[]): Node[] {
  const result: Node[] = []
  const visited = new Set<string>()
  
  function visit(nodeId: string) {
    if (visited.has(nodeId)) return
    visited.add(nodeId)
    
    const children = getChildren(nodeId, edges)
    children.forEach(childId => visit(childId))
    
    const node = nodes.find(n => n.id === nodeId)
    if (node) result.push(node)
  }
  
  getRootNodes(nodes, edges).forEach(n => visit(n.id))
  return result
}

function buildMarkdown(node: Node, nodes: Node[], edges: Edge[]): string {
  const data = node.data as unknown as SkillNodeData
  const children = getChildren(node.id, edges)
  
  let md = `### ${data.label}\n\n`
  md += `_Type: ${data.type}_\n\n`
  
  if (data.config && Object.keys(data.config).length > 0) {
    md += '**Configuration:**\n'
    md += '```json\n'
    md += JSON.stringify(data.config, null, 2)
    md += '\n```\n\n'
  }
  
  if (children.length > 0) {
    md += '**Flow:**\n'
    children.forEach(childId => {
      const child = nodes.find(n => n.id === childId)
      if (child) {
        const childData = child.data as unknown as SkillNodeData
        md += `- → ${childData.label} (${childData.type})\n`
      }
    })
  }
  
  return md
}

export const exporter = {
  generateSkillMd(nodes: Node[], edges: Edge[]): string {
    const sortedNodes = topologicalSort(nodes, edges)
    
    let md = `---
name: my-skill
description: Generated skill workflow
metadata:
  version: 1.0
---

# Skill Workflow

## Overview

Generated from Agent-Skill-Visualizer

## Nodes

`
    
    sortedNodes.forEach(node => {
      md += buildMarkdown(node, nodes, edges)
      md += '\n---\n\n'
    })
    
    // Add When to Activate section
    md += `## When to Activate

Activate this skill when the user:

`
    
    const triggers = nodes.filter(n => (n.data as unknown as SkillNodeData).type === 'trigger')
    if (triggers.length > 0) {
      triggers.forEach(t => {
        const data = t.data as unknown as SkillNodeData
        const cmd = data.config?.command || 'command'
        md += `- Uses \`${cmd}\` command\n`
      })
    } else {
      md += '- Manually triggered\n'
    }
    
    // Add workflow example
    md += `

## Workflow

\`\`\`
`
    
    const buildFlowTree = (nodeId: string, indent: string = ''): string => {
      const node = nodes.find(n => n.id === nodeId)
      if (!node) return ''
      
      const data = node.data as unknown as SkillNodeData
      let tree = `${indent}[${data.type}] ${data.label}\n`
      
      const children = getChildren(nodeId, edges)
      children.forEach(childId => {
        tree += buildFlowTree(childId, indent + '  ')
      })
      
      return tree
    }
    
    getRootNodes(nodes, edges).forEach(root => {
      md += buildFlowTree(root.id)
    })
    
    md += `\`\`\`

## Configuration

No additional configuration required.
`
    
    return md
  },
}
