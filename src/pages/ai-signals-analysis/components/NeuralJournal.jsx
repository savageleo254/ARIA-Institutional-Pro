import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const NeuralJournal = ({ journalEntries }) => {
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('timestamp');

  const entryTypes = [
    { value: 'all', label: 'All Entries', icon: 'FileText' },
    { value: 'prediction', label: 'Predictions', icon: 'Brain' },
    { value: 'execution', label: 'Executions', icon: 'Play' },
    { value: 'analysis', label: 'Analysis', icon: 'Search' },
    { value: 'alert', label: 'Alerts', icon: 'AlertTriangle' }
  ];

  const sortOptions = [
    { value: 'timestamp', label: 'Latest First' },
    { value: 'confidence', label: 'Confidence' },
    { value: 'importance', label: 'Importance' }
  ];

  const filteredEntries = journalEntries?.filter(entry => filterType === 'all' || entry?.type === filterType)?.sort((a, b) => {
      if (sortBy === 'timestamp') return new Date(b.timestamp) - new Date(a.timestamp);
      if (sortBy === 'confidence') return b?.confidence - a?.confidence;
      if (sortBy === 'importance') return b?.importance - a?.importance;
      return 0;
    });

  const getTypeIcon = (type) => {
    const typeData = entryTypes?.find(t => t?.value === type);
    return typeData?.icon || 'FileText';
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'prediction': return 'text-primary';
      case 'execution': return 'text-success';
      case 'analysis': return 'text-accent';
      case 'alert': return 'text-warning';
      default: return 'text-muted-foreground';
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-success';
    if (confidence >= 60) return 'text-warning';
    return 'text-error';
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date?.toLocaleDateString();
  };

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <Icon name="BookOpen" size={20} color="white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Neural Journal</h3>
              <p className="text-sm text-muted-foreground">AI reasoning and trade explanations</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e?.target?.value)}
              className="bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground"
            >
              {entryTypes?.map(type => (
                <option key={type?.value} value={type?.value}>{type?.label}</option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e?.target?.value)}
              className="bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground"
            >
              {sortOptions?.map(option => (
                <option key={option?.value} value={option?.value}>{option?.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div className="flex h-96">
        {/* Entries List */}
        <div className="w-1/2 border-r border-border overflow-y-auto">
          <div className="p-4 space-y-3">
            {filteredEntries?.map((entry) => (
              <div
                key={entry?.id}
                onClick={() => setSelectedEntry(entry)}
                className={`p-4 rounded-lg cursor-pointer transition-all duration-200 ${
                  selectedEntry?.id === entry?.id 
                    ? 'bg-primary/10 border border-primary/20' :'bg-background hover:bg-muted/30 border border-transparent'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`w-8 h-8 rounded-md flex items-center justify-center bg-muted ${getTypeColor(entry?.type)}`}>
                    <Icon name={getTypeIcon(entry?.type)} size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium text-foreground truncate">
                        {entry?.title}
                      </h4>
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(entry?.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                      {entry?.summary}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-muted-foreground">Model:</span>
                        <span className="text-xs font-medium text-foreground">{entry?.model}</span>
                      </div>
                      {entry?.confidence && (
                        <span className={`text-xs font-medium ${getConfidenceColor(entry?.confidence)}`}>
                          {entry?.confidence}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Entry Details */}
        <div className="w-1/2 overflow-y-auto">
          {selectedEntry ? (
            <div className="p-6">
              <div className="flex items-start space-x-4 mb-6">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-muted ${getTypeColor(selectedEntry?.type)}`}>
                  <Icon name={getTypeIcon(selectedEntry?.type)} size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    {selectedEntry?.title}
                  </h3>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <span>{selectedEntry?.model}</span>
                    <span>•</span>
                    <span>{formatTimestamp(selectedEntry?.timestamp)}</span>
                    {selectedEntry?.confidence && (
                      <>
                        <span>•</span>
                        <span className={getConfidenceColor(selectedEntry?.confidence)}>
                          {selectedEntry?.confidence}% confidence
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Entry Content */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-3">Analysis</h4>
                  <div className="bg-background rounded-lg p-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {selectedEntry?.content}
                    </p>
                  </div>
                </div>

                {selectedEntry?.reasoning && (
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-3">AI Reasoning Chain</h4>
                    <div className="bg-background rounded-lg p-4">
                      <div className="space-y-3">
                        {selectedEntry?.reasoning?.map((step, index) => (
                          <div key={index} className="flex items-start space-x-3">
                            <div className="w-6 h-6 bg-primary/20 text-primary rounded-full flex items-center justify-center text-xs font-medium">
                              {index + 1}
                            </div>
                            <p className="text-sm text-muted-foreground flex-1">
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {selectedEntry?.factors && (
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-3">Key Factors</h4>
                    <div className="bg-background rounded-lg p-4">
                      <div className="grid grid-cols-1 gap-3">
                        {selectedEntry?.factors?.map((factor, index) => (
                          <div key={index} className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">{factor?.name}</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                                <div 
                                  className={`h-full transition-all duration-300 ${
                                    factor?.impact > 0 ? 'bg-success' : 'bg-error'
                                  }`}
                                  style={{ width: `${Math.abs(factor?.impact)}%` }}
                                />
                              </div>
                              <span className={`text-xs font-medium ${
                                factor?.impact > 0 ? 'text-success' : 'text-error'
                              }`}>
                                {factor?.impact > 0 ? '+' : ''}{factor?.impact}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {selectedEntry?.outcome && (
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-3">Outcome</h4>
                    <div className={`rounded-lg p-4 ${
                      selectedEntry?.outcome?.success 
                        ? 'bg-success/10 border border-success/20' :'bg-error/10 border border-error/20'
                    }`}>
                      <div className="flex items-center space-x-2 mb-2">
                        <Icon 
                          name={selectedEntry?.outcome?.success ? "CheckCircle" : "XCircle"} 
                          size={16} 
                          className={selectedEntry?.outcome?.success ? 'text-success' : 'text-error'} 
                        />
                        <span className={`text-sm font-medium ${
                          selectedEntry?.outcome?.success ? 'text-success' : 'text-error'
                        }`}>
                          {selectedEntry?.outcome?.success ? 'Successful' : 'Failed'}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {selectedEntry?.outcome?.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3 mt-6 pt-4 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  iconName="Copy"
                  iconPosition="left"
                >
                  Copy Analysis
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconName="Share"
                  iconPosition="left"
                >
                  Share Entry
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconName="Bookmark"
                  iconPosition="left"
                >
                  Bookmark
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Icon name="BookOpen" size={48} className="text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">Select an Entry</h3>
                <p className="text-sm text-muted-foreground">
                  Choose a journal entry to view detailed AI reasoning and analysis
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Footer */}
      <div className="p-4 border-t border-border bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground">
              {filteredEntries?.length} entries
            </span>
            <div className="w-px h-4 bg-border"></div>
            <span className="text-sm text-muted-foreground">
              Last updated: {new Date()?.toLocaleTimeString()}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              iconName="Download"
              iconPosition="left"
            >
              Export Journal
            </Button>
            <Button
              variant="outline"
              size="sm"
              iconName="RefreshCw"
              iconPosition="left"
            >
              Refresh
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NeuralJournal;