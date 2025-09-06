import React from 'react';
import Icon from '../../../components/AppIcon';

const ResourceUsage = ({ resources }) => {
  const getUsageColor = (percentage) => {
    if (percentage >= 90) return 'text-error';
    if (percentage >= 75) return 'text-warning';
    return 'text-success';
  };

  const getUsageBg = (percentage) => {
    if (percentage >= 90) return 'bg-error';
    if (percentage >= 75) return 'bg-warning';
    return 'bg-success';
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(1)) + ' ' + sizes?.[i];
  };

  return (
    <div className="glass-panel rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-foreground">Resource Usage</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {resources?.map((resource) => (
          <div key={resource?.id} className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-muted/20 rounded-lg flex items-center justify-center">
                  <Icon name={resource?.icon} size={16} className="text-foreground" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">{resource?.name}</h4>
                  <p className="text-xs text-muted-foreground">{resource?.description}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-lg font-bold font-data ${getUsageColor(resource?.percentage)}`}>
                  {resource?.percentage}%
                </span>
                <p className="text-xs text-muted-foreground">
                  {resource?.used} / {resource?.total}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="w-full bg-muted/20 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${getUsageBg(resource?.percentage)}`}
                  style={{ width: `${resource?.percentage}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Available: {resource?.available}</span>
                <span>Peak: {resource?.peak}%</span>
              </div>
            </div>

            {resource?.processes && (
              <div className="mt-4">
                <h5 className="text-xs font-medium text-muted-foreground mb-2">Top Processes</h5>
                <div className="space-y-1">
                  {resource?.processes?.slice(0, 3)?.map((process, index) => (
                    <div key={index} className="flex justify-between text-xs">
                      <span className="text-foreground truncate">{process.name}</span>
                      <span className="text-muted-foreground font-data">{process.usage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResourceUsage;