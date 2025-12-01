import { useEffect, useState } from 'react';
import { 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemText, 
  Button, 
  Typography, 
  Box 
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { actions, surveyState$ } from './store';
import type { Question } from './store';

export function QuestionList() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const sub = surveyState$.subscribe(state => {
      setQuestions(state.questions);
      setSelectedId(state.selectedId);
    });
    return () => sub.unsubscribe();
  }, []);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom>
          Questions
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />} 
          fullWidth
          onClick={() => actions.addQuestion()}
        >
          Add Question
        </Button>
      </Box>
      <List sx={{ flex: 1, overflow: 'auto' }}>
        {questions.map((q) => (
          <ListItem key={q.id} disablePadding>
            <ListItemButton 
              selected={selectedId === q.id}
              onClick={() => actions.selectQuestion(q.id)}
            >
              <ListItemText 
                primary={q.title || "Untitled Question"} 
                secondary={q.type}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
