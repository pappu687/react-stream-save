import { useEffect, useState } from 'react';
import { 
  Box, 
  Typography, 
  TextField, 
  Paper, 
  Radio, 
  RadioGroup, 
  FormControlLabel, 
  Checkbox, 
  Select, 
  MenuItem, 
  Rating,
  FormControl,
  InputLabel
} from '@mui/material';
import { actions, surveyState$ } from './store';
import type { Question } from './store';

export function QuestionRenderer() {
  const [question, setQuestion] = useState<Question | null>(null);

  useEffect(() => {
    const sub = surveyState$.subscribe(state => {
      const q = state.questions.find(q => q.id === state.selectedId);
      setQuestion(q || null);
    });
    return () => sub.unsubscribe();
  }, []);

  if (!question) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'text.secondary' }}>
        <Typography>Select a question to edit</Typography>
      </Box>
    );
  }

  const renderContent = () => {
    switch (question.type) {
      case 'text':
        return (
          <TextField 
            fullWidth 
            placeholder={question.placeholder} 
            disabled 
            variant="outlined"
          />
        );
      
      case 'multiple_choice':
        return (
          <RadioGroup>
            {question.options.map((opt, i) => (
              <FormControlLabel 
                key={i} 
                value={opt} 
                control={<Radio disabled />} 
                label={opt} 
              />
            ))}
            {question.allowOther && (
              <FormControlLabel 
                value="other" 
                control={<Radio disabled />} 
                label="Other" 
              />
            )}
          </RadioGroup>
        );

      case 'checkbox':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {question.options.map((opt, i) => (
              <FormControlLabel 
                key={i} 
                control={<Checkbox disabled />} 
                label={opt} 
              />
            ))}
          </Box>
        );

      case 'dropdown':
        return (
          <FormControl fullWidth>
            <InputLabel>Select...</InputLabel>
            <Select disabled label="Select..." value="">
              {question.options.map((opt, i) => (
                <MenuItem key={i} value={opt}>{opt}</MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case 'rating':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Rating max={question.scale} readOnly size="large" />
            {question.labels && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <Typography variant="caption">{question.labels.low}</Typography>
                <Typography variant="caption">{question.labels.high}</Typography>
              </Box>
            )}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ p: 4, height: '100%', overflow: 'auto' }}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
        <TextField
          fullWidth
          variant="standard"
          value={question.title}
          onChange={(e) => actions.updateQuestion(question.id, { title: e.target.value })}
          placeholder="Question Title"
          InputProps={{
            style: { fontSize: '1.5rem', fontWeight: 500 }
          }}
          sx={{ mb: 4 }}
        />
        
        <Box sx={{ mb: 4 }}>
          {renderContent()}
        </Box>

        <FormControlLabel
          control={
            <Checkbox 
              checked={question.required} 
              onChange={(e) => actions.updateQuestion(question.id, { required: e.target.checked })}
            />
          }
          label="Required"
        />
      </Paper>
    </Box>
  );
}
