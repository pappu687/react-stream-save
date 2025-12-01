import { useEffect, useState } from "react";
import { Box, CssBaseline, ThemeProvider, createTheme, CircularProgress, Typography } from "@mui/material";
import { QuestionList } from "./QuestionList";
import { QuestionRenderer } from "./QuestionRenderer";
import { PropertyPanel } from "./PropertyPanel";
import { pollingStream$ } from "./store";

// Material UI Theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    background: {
      default: '#f5f5f5',
    },
  },
});

export default function App() {
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Subscribe to RxJS polling stream
    const subscription = pollingStream$.subscribe(async (batch) => {
      if (!batch || batch.length === 0) return;
      
      setIsSaving(true);
      
      console.log('🌐 Sending to server...');
      console.log('📦 Batch details:');
      batch.forEach((question, index) => {
        console.log(`\n📝 Question #${index + 1}:`);
        console.log(`   ID: ${question.id}`);
        console.log(`   Type: ${question.type}`);
        console.log(`   Title: ${question.title}`);
        console.log(`   Required: ${question.required}`);
        
        // Log type-specific attributes
        if (question.type === 'text') {
          console.log(`   Placeholder: ${question.placeholder}`);
          if (question.maxLength) console.log(`   Max Length: ${question.maxLength}`);
        } else if (['multiple_choice', 'checkbox', 'dropdown'].includes(question.type)) {
          console.log(`   Options: [${(question as any).options?.join(', ')}]`);
          console.log(`   Allow Other: ${(question as any).allowOther}`);
        } else if (question.type === 'rating') {
          console.log(`   Scale: ${(question as any).scale}`);
          if ((question as any).labels) {
            console.log(`   Labels: Low="${(question as any).labels.low}", High="${(question as any).labels.high}"`);
          }
        }
      });
      
      // Simulate server request
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log(`✅ Server saved ${batch.length} question(s) successfully`);
      console.log('='.repeat(60) + '\n');
      
      setIsSaving(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header / Status Bar */}
        <Box sx={{ 
          px: 3, 
          py: 1, 
          bgcolor: 'white', 
          borderBottom: 1, 
          borderColor: 'divider',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: 50
        }}>
          <Typography variant="subtitle2" color="text.secondary">
            RxJS Survey Editor
          </Typography>
          {isSaving && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={16} />
              <Typography variant="caption" color="primary">
                Saving changes...
              </Typography>
            </Box>
          )}
        </Box>

        {/* Main 3-Column Layout */}
        <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Left: Question List */}
          <Box sx={{ width: '25%', height: '100%', borderRight: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
            <QuestionList />
          </Box>

          {/* Middle: Renderer */}
          <Box sx={{ width: '50%', height: '100%', overflow: 'hidden', bgcolor: 'background.default' }}>
            <QuestionRenderer />
          </Box>

          {/* Right: Properties */}
          <Box sx={{ width: '25%', height: '100%', borderLeft: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
            <PropertyPanel />
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}