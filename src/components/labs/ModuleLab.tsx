import React from 'react';
import {
  BayesLab,
  ContinuousLab,
  CountingLab,
  DiscreteLab,
  PoissonApproxLab,
} from './LabsPart1';
import {
  BetaBayesLab,
  CltAndPoissonLab,
  EveLawLab,
  JointBvnLab,
  MarkovLab,
  MgfLab,
} from './LabsPart2';

export const ModuleLab: React.FC<{ moduleId: string }> = ({ moduleId }) => {
  switch (moduleId) {
    case 'ch1-counting':
      return <CountingLab />;
    case 'ch2-condprob':
      return <BayesLab />;
    case 'ch3-discrete':
      return <DiscreteLab />;
    case 'ch4-expectation':
      return <PoissonApproxLab />;
    case 'ch5-continuous':
      return <ContinuousLab />;
    case 'ch6-mgf':
      return <MgfLab />;
    case 'ch7-joint':
      return <JointBvnLab />;
    case 'ch8-transforms':
      return <BetaBayesLab />;
    case 'ch9-condexp':
      return <EveLawLab />;
    case 'ch10-limits':
      return <CltAndPoissonLab />;
    case 'ch11-markov':
      return <MarkovLab />;
    default:
      return null;
  }
};
