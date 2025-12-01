import { useEffect, useState } from 'react';
import { 
  Box, 
  TextField, 
  FormControlLabel, 
  Switch, 
  Typography, 
  Select, 
  MenuItem, 
  FormControl, 
  InputLabel,
  Divider,
  Chip
} from '@mui/material';
import { actions, surveyState$ } from './store';
import type { Question } from './store';

export function PropertyPanel() {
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
        <Typography>No question selected</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
      <Typography variant="h6" gutterBottom>Properties</Typography>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <TextField
          label="Question Title"
          fullWidth
          value={question.title}
          onChange={(e) => actions.updateQuestion(question.id, { title: e.target.value })}
        />

        <FormControlLabel
          control={
            <Switch
              checked={question.required}
              onChange={(e) => actions.updateQuestion(question.id, { required: e.target.checked })}
            />
          }
          label="Required"
        />

        <Divider />

        {question.type === 'text' && (
          <>
            <TextField
              label="Placeholder"
              fullWidth
              value={question.placeholder}
              onChange={(e) => actions.updateQuestion(question.id, { placeholder: e.target.value })}
            />
            <TextField
              label="Max Length"
              type="number"
              fullWidth
              value={question.maxLength || ''}
              onChange={(e) => actions.updateQuestion(question.id, { maxLength: e.target.value ? +e.target.value : undefined })}
            />
          </>
        )}

        {(question.type === 'multiple_choice' || question.type === 'checkbox' || question.type === 'dropdown') && (
          <>
            <TextField
              label="Options (one per line)"
              multiline
              rows={4}
              fullWidth
              value={question.options.join('\n')}
              onChange={(e) => actions.updateQuestion(question.id, { 
                options: e.target.value.split('\n')
              })}
            />
            
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {question.options.map((opt, i) => (
                <Chip key={i} label={opt} size="small" />
              ))}
            </Box>

            {question.type === 'multiple_choice' && (
              <FormControlLabel
                control={
                  <Switch
                    checked={!!question.allowOther}
                    onChange={(e) => actions.updateQuestion(question.id, { allowOther: e.target.checked })}
                  />
                }
                label="Allow 'Other' option"
              />
            )}
          </>
        )}

        {question.type === 'rating' && (
          <>
            <FormControl fullWidth>
              <InputLabel>Scale</InputLabel>
              <Select
                value={question.scale}
                label="Scale"
                onChange={(e) => actions.updateQuestion(question.id, { scale: +e.target.value as any })}
              >
                <MenuItem value={5}>1 - 5</MenuItem>
                <MenuItem value={7}>1 - 7</MenuItem>
                <MenuItem value={10}>1 - 10</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              label="Low Label"
              fullWidth
              value={question.labels?.low || ''}
              onChange={(e) => actions.updateQuestion(question.id, { 
                labels: { ...(question.labels || { high: '' }), low: e.target.value } 
              })}
            />
            
            <TextField
              label="High Label"
              fullWidth
              value={question.labels?.high || ''}
              onChange={(e) => actions.updateQuestion(question.id, { 
                labels: { ...(question.labels || { low: '' }), high: e.target.value } 
              })}
            />
          </>
        )}
      </Box>
    </Box>
  );
}
