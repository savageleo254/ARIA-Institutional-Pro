import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AuditTrail = ({ auditLogs }) => {
  const [filter, setFilter] = useState('all');
  const [expandedLog, setExpandedLog] = useState(null);

  const getActionIcon = (action) => {
    switch (action) {
      case 'login':
        return 'LogIn';
      case 'logout':
        return 'LogOut';
      case 'trade':
        return 'TrendingUp';
      case 'config':
        return 'Settings';
      case 'alert':
        return 'Bell';
      case 'error':
        return 'AlertTriangle';
      default:
        return 'Activity';
    }
  };

  const getActionColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'text-error';
      case 'medium':
        return 'text-warning';
      case 'low':
        return 'text-success';
      default:
        return 'text-muted-foreground';
    }
  };

  const filteredLogs = filter === 'all' ? auditLogs : auditLogs?.filter(log => log?.category === filter);

  const handleExport = () => {
    // Audit entry details requested
  };

  const toggleExpanded = (logId) => {
    setExpandedLog(expandedLog === logId ? null : logId);
  };

  return (
    <div className="glass-panel rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-foreground">Audit Trail</h3>
        <div className="flex items-center space-x-3">
          <div className="flex bg-muted/20 rounded-lg p-1">
            {['all', 'security', 'trading', 'system', 'user']?.map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-200 capitalize ${
                  filter === filterType
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {filterType}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" iconName="Download" onClick={handleExport}>
            Export
          </Button>
        </div>
      </div>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredLogs?.map((log) => (
          <div key={log?.id} className="border border-border/50 rounded-lg">
            <div 
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/5 transition-colors"
              onClick={() => toggleExpanded(log?.id)}
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Icon 
                    name={getActionIcon(log?.action)} 
                    size={16} 
                    className={getActionColor(log?.severity)} 
                  />
                  <span className="font-medium text-foreground">{log?.action}</span>
                </div>
                <div className="flex items-center space-x-4 text-sm">
                  <span className="text-muted-foreground">User:</span>
                  <span className="text-foreground">{log?.user}</span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-muted-foreground">IP:</span>
                  <span className="font-data text-foreground">{log?.ipAddress}</span>
                  <span className="text-muted-foreground">•</span>
                  <span className="font-data text-foreground">{log?.timestamp}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full bg-muted/20 ${getActionColor(log?.severity)}`}>
                  {log?.severity}
                </span>
                <Icon 
                  name={expandedLog === log?.id ? "ChevronUp" : "ChevronDown"} 
                  size={16} 
                  className="text-muted-foreground" 
                />
              </div>
            </div>

            {expandedLog === log?.id && (
              <div className="px-4 pb-4 border-t border-border/50">
                <div className="mt-3 space-y-3">
                  <div>
                    <h5 className="text-sm font-medium text-foreground mb-1">Description</h5>
                    <p className="text-sm text-muted-foreground">{log?.description}</p>
                  </div>
                  
                  {log?.details && (
                    <div>
                      <h5 className="text-sm font-medium text-foreground mb-1">Details</h5>
                      <div className="bg-muted/10 rounded-lg p-3">
                        <pre className="text-xs font-data text-foreground whitespace-pre-wrap">
                          {JSON.stringify(log?.details, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Session ID: {log?.sessionId}</span>
                    <span>Request ID: {log?.requestId}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuditTrail;