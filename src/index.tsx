#!/usr/bin/env node
import 'dotenv/config';
import { program } from 'commander';
import { render } from 'ink';
import React from 'react';
import App from './app.js';
import { existsSync } from 'fs';
import { resolve } from 'path';

program
  .name('reading-companion')
  .description('TUI reading companion with LLM chat integration')
  .version('0.1.0')
  .argument('<file>', 'Text or PDF file to read')
  .option('-r, --resume', 'Resume previous session')
  .action((file: string, options: { resume?: boolean }) => {
    const filePath = resolve(file);

    if (!existsSync(filePath)) {
      console.error(`Error: File not found: ${filePath}`);
      process.exit(1);
    }

    render(<App filePath={filePath} resume={options.resume} />);
  });

program.parse();
