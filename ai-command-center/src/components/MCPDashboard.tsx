import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface MCPServerStatus {
  id: string;
  name: string;
  icon: string;
  role: string;
  status: 'active' | 'processing' | 'offline';
  latency?: number;
  stats: {
    label: string;
    value: string | number;
  }[];
  actions?: {
    label: string;
    onClick: () => void;
  }[];
}

export interface MCPDashboardProps {
  servers?: MCPServerStatus[];
  compact?: boolean;
}

const defaultServers: MCPServerStatus[] = [
  {
    id: 'owlex',
    name: 'Owlex',
    icon: '🦉',
    role: 'LLM Router',
    status: 'active',
    latency: 3.2,
    stats: [
      { label: 'Queries', value: 47 },
      { label: 'Accuracy', value: '96%' },
      { label: 'Model', value: 'Haiku' },
    ],
  },
  {
    id: 'testsprite',
    name: 'TestSprite',
    icon: '🧪',
    role: 'QA Engineer',
    status: 'active',
    stats: [
      { label: 'Tests Run', value: '1,247' },
      { label: 'Bugs Caught', value: 89 },
      { label: 'Pass Rate', value: '94%' },
    ],
  },
  {
    id: 'context7',
    name: 'Context7',
    icon: '📚',
    role: 'Researcher',
    status: 'active',
    stats: [
      { label: 'Cache Hit', value: '89%' },
      { label: 'Docs Fetched', value: 234 },
      { label: 'Libs Indexed', value: 47 },
    ],
  },
  {
    id: 'ui-designer',
    name: 'UI Designer',
    icon: '🎨',
    role: 'Visual Analyzer',
    status: 'processing',
    stats: [
      { label: 'Visual Score', value: 'A+' },
      { label: 'Scans', value: 156 },
      { label: 'Fixes', value: 23 },
    ],
  },
  {
    id: 'backend',
    name: 'Backend Engine',
    icon: '⚙️',
    role: 'Core Logic',
    status: 'active',
    stats: [
      { label: 'Efficiency', value: '98%' },
      { label: 'Optimizations', value: 34 },
      { label: 'Uptime', value: '99.9%' },
    ],
  },
];

export const MCPDashboard: React.FC<MCPDashboardProps> = ({
  servers = defaultServers,
  compact = false,
}) => {
  const [expandedServer, setExpandedServer] = useState<string | null>(null);

  const getStatusColor = (status: MCPServerStatus['status']) => {
    switch (status) {
      case 'active':
        return '#00ff88'; // Green
      case 'processing':
        return '#f59e0b'; // Orange
      case 'offline':
        return '#ef4444'; // Red
    }
  };

  const getStatusIcon = (status: MCPServerStatus['status']) => {
    switch (status) {
      case 'active':
        return '🟢';
      case 'processing':
        return '🟡';
      case 'offline':
        return '🔴';
    }
  };

  const getStatusLabel = (status: MCPServerStatus['status']) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'processing':
        return 'Processing';
      case 'offline':
        return 'Offline';
    }
  };

  const handleServerClick = (serverId: string) => {
    setExpandedServer(expandedServer === serverId ? null : serverId);
  };

  return (
    <div className="mcp-dashboard">
      {/* Header */}
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            style={{ fontSize: compact ? '2rem' : '3rem' }}
          >
            🎯
          </motion.div>
          <div>
            <h2 style={{ color: '#00f7ff', margin: 0, fontSize: compact ? '1.25rem' : '1.5rem' }}>
              AI TEAM STATUS
            </h2>
            <div style={{ fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.6)', marginTop: '0.25rem' }}>
              MCP Server Dashboard - All Systems
            </div>
          </div>
        </div>
      </div>

      {/* Server Grid */}
      <div
        className="servers-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: compact ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '1rem',
        }}
      >
        {servers.map((server, index) => (
          <motion.div
            key={server.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="server-card"
            onClick={() => handleServerClick(server.id)}
            style={{
              padding: '1.5rem',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              border: `2px solid ${getStatusColor(server.status)}33`,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
            whileHover={{
              scale: 1.02,
              borderColor: getStatusColor(server.status),
              boxShadow: `0 0 20px ${getStatusColor(server.status)}33`,
            }}
          >
            {/* Server Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <motion.div
                  animate={
                    server.status === 'processing'
                      ? { rotate: [0, 10, -10, 0] }
                      : server.status === 'active'
                      ? { y: [0, -5, 0] }
                      : {}
                  }
                  transition={{
                    duration: server.status === 'processing' ? 0.5 : 2,
                    repeat: Infinity,
                  }}
                  style={{ fontSize: '2rem' }}
                >
                  {server.icon}
                </motion.div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '1.125rem', color: getStatusColor(server.status) }}>
                    {server.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)' }}>
                    {server.role}
                  </div>
                </div>
              </div>

              {/* Status indicator */}
              <div style={{ textAlign: 'right' }}>
                <motion.div
                  animate={
                    server.status === 'active' || server.status === 'processing'
                      ? { scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }
                      : {}
                  }
                  transition={{ duration: 2, repeat: Infinity }}
                  style={{
                    display: 'inline-block',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: getStatusColor(server.status),
                    boxShadow: `0 0 10px ${getStatusColor(server.status)}`,
                    marginBottom: '0.25rem',
                  }}
                />
                <div style={{ fontSize: '0.75rem', color: getStatusColor(server.status), fontWeight: 600 }}>
                  {getStatusLabel(server.status)}
                </div>
                {server.latency && (
                  <div style={{ fontSize: '0.625rem', color: 'rgba(255, 255, 255, 0.5)' }}>
                    {server.latency}ms
                  </div>
                )}
              </div>
            </div>

            {/* Stats */}
            <div
              className="server-stats"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '0.75rem',
                marginBottom: '1rem',
              }}
            >
              {server.stats.map((stat, i) => (
                <div
                  key={i}
                  style={{
                    padding: '0.5rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '6px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#00f7ff', marginBottom: '0.25rem' }}>
                    {stat.value}
                  </div>
                  <div style={{ fontSize: '0.625rem', color: 'rgba(255, 255, 255, 0.5)' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Expanded Details */}
            <AnimatePresence>
              {expandedServer === server.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{
                    paddingTop: '1rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#667eea', marginBottom: '0.5rem' }}>
                    Quick Actions:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log(`Configure ${server.name}`);
                      }}
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'rgba(102, 126, 234, 0.2)',
                        border: '1px solid #667eea',
                        borderRadius: '6px',
                        color: '#667eea',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      ⚙️ Configure
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log(`Test ${server.name}`);
                      }}
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'rgba(0, 255, 136, 0.2)',
                        border: '1px solid #00ff88',
                        borderRadius: '6px',
                        color: '#00ff88',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      🧪 Test
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log(`View ${server.name} docs`);
                      }}
                      style={{
                        padding: '0.5rem 1rem',
                        background: 'rgba(0, 247, 255, 0.2)',
                        border: '1px solid #00f7ff',
                        borderRadius: '6px',
                        color: '#00f7ff',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      📚 Docs
                    </motion.button>
                  </div>

                  {/* Additional info */}
                  <div
                    style={{
                      marginTop: '0.75rem',
                      padding: '0.75rem',
                      background: 'rgba(0, 0, 0, 0.2)',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      color: 'rgba(255, 255, 255, 0.7)',
                      lineHeight: '1.5',
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Last Activity:</div>
                    <div>• Connected and operational</div>
                    <div>• Last query: 2 minutes ago</div>
                    <div>• Health check: ✓ Passed</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Click hint */}
            <div
              style={{
                marginTop: '0.75rem',
                fontSize: '0.625rem',
                color: 'rgba(255, 255, 255, 0.4)',
                textAlign: 'center',
              }}
            >
              {expandedServer === server.id ? '▲ Click to collapse' : '▼ Click for actions'}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add New Server */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: servers.length * 0.1 + 0.2 }}
        style={{
          marginTop: '1.5rem',
          padding: '1.5rem',
          background: 'rgba(255, 255, 255, 0.03)',
          borderRadius: '12px',
          border: '2px dashed rgba(255, 255, 255, 0.2)',
          textAlign: 'center',
          cursor: 'pointer',
        }}
        whileHover={{
          borderColor: 'rgba(102, 126, 234, 0.5)',
          background: 'rgba(102, 126, 234, 0.05)',
        }}
        onClick={() => console.log('Add new MCP server')}
      >
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>➕</div>
        <div style={{ fontWeight: 600, color: '#667eea' }}>Add New MCP Server</div>
        <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', marginTop: '0.25rem' }}>
          Connect additional AI team members
        </div>
      </motion.div>

      {/* Summary Footer */}
      <div
        style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: 'rgba(0, 247, 255, 0.05)',
          borderRadius: '8px',
          border: '1px solid rgba(0, 247, 255, 0.2)',
          display: 'flex',
          justifyContent: 'space-around',
          textAlign: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: '#00ff88' }}>
            {servers.filter((s) => s.status === 'active').length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)' }}>Active</div>
        </div>
        <div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: '#f59e0b' }}>
            {servers.filter((s) => s.status === 'processing').length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)' }}>Processing</div>
        </div>
        <div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: '#ef4444' }}>
            {servers.filter((s) => s.status === 'offline').length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)' }}>Offline</div>
        </div>
        <div>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: '#00f7ff' }}>
            {servers.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)' }}>Total</div>
        </div>
      </div>
    </div>
  );
};
