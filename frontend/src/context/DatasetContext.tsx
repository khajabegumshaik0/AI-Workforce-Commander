import React, { createContext, useContext, useState, useEffect } from 'react';
import { Dataset } from '../types';
import { api } from '../services/api';

interface DatasetContextType {
  datasets: Dataset[];
  activeDataset: Dataset | null;
  activeAnalysisId: number | null;
  isLoading: boolean;
  error: string | null;
  refreshDatasets: () => Promise<void>;
  selectDataset: (dataset: Dataset) => void;
  setActiveAnalysisId: (id: number | null) => void;
  loadSampleDataset: () => Promise<Dataset>;
}

const DatasetContext = createContext<DatasetContextType | undefined>(undefined);

export const DatasetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [activeDataset, setActiveDataset] = useState<Dataset | null>(null);
  const [activeAnalysisId, setActiveAnalysisId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshDatasets = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const list = await api.getDatasets();
      setDatasets(list);

      // Auto-select first dataset or keep current selection if valid
      if (list.length > 0) {
        if (!activeDataset || !list.find(d => d.id === activeDataset.id)) {
          setActiveDataset(list[0]);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load datasets');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshDatasets();
  }, []);

  const selectDataset = (dataset: Dataset) => {
    setActiveDataset(dataset);
    // When switching dataset, clear analysis ID so user or page can run fresh
    setActiveAnalysisId(null);
  };

  const handleLoadSample = async (): Promise<Dataset> => {
    setIsLoading(true);
    try {
      const sample = await api.loadSampleDataset();
      await refreshDatasets();
      setActiveDataset(sample);
      return sample;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DatasetContext.Provider
      value={{
        datasets,
        activeDataset,
        activeAnalysisId,
        isLoading,
        error,
        refreshDatasets,
        selectDataset,
        setActiveAnalysisId,
        loadSampleDataset: handleLoadSample,
      }}
    >
      {children}
    </DatasetContext.Provider>
  );
};

export const useDataset = () => {
  const context = useContext(DatasetContext);
  if (!context) {
    throw new Error('useDataset must be used within a DatasetProvider');
  }
  return context;
};
