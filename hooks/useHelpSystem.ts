import { useState, useCallback } from 'react';

interface HelpSystemState {
  isHelpOpen: boolean;
  initialQuery: string;
  showContextualHelp: boolean;
  completedHelpTopics: string[];
}

export const useHelpSystem = () => {
  const [state, setState] = useState<HelpSystemState>({
    isHelpOpen: false,
    initialQuery: '',
    showContextualHelp: true,
    completedHelpTopics: []
  });

  const openHelp = useCallback((query: string = '') => {
    setState(prev => ({
      ...prev,
      isHelpOpen: true,
      initialQuery: query
    }));
  }, []);

  const closeHelp = useCallback(() => {
    setState(prev => ({
      ...prev,
      isHelpOpen: false,
      initialQuery: ''
    }));
  }, []);

  const toggleContextualHelp = useCallback(() => {
    setState(prev => ({
      ...prev,
      showContextualHelp: !prev.showContextualHelp
    }));
  }, []);

  const markTopicCompleted = useCallback((topic: string) => {
    setState(prev => ({
      ...prev,
      completedHelpTopics: [...prev.completedHelpTopics, topic]
    }));
  }, []);

  const isTopicCompleted = useCallback((topic: string) => {
    return state.completedHelpTopics.includes(topic);
  }, [state.completedHelpTopics]);

  return {
    ...state,
    openHelp,
    closeHelp,
    toggleContextualHelp,
    markTopicCompleted,
    isTopicCompleted
  };
};