# FAQ Maker

A lightweight, single-page FAQ generator. Enter a topic and the app asks Anthropic's Messages API to produce six beginner-friendly questions with short answers, displayed in an interactive accordion.

> **About the screenshots:** The screenshots below were supplied with this request and show a related FAQ site with Wikipedia attribution, a language selector, and a theme control. Those details do not appear in the source files in this ZIP. The included source is a separate FAQ Maker implementation that uses Anthropic for answer generation.

## Screenshots

### Home screen

![FAQ home screen](screenshots/faq-home.png)

### Ambiguous topic prompt

![Ambiguous topic prompt](screenshots/faq-ambiguous-topic.png)

### Generated FAQ results

![Generated FAQ results](screenshots/faq-results.png)

## Features in the ZIP source

- Generates six FAQ entries for a topic using Anthropic's Messages API.
- Shows loading feedback and readable error messages.
- Includes clickable example topics.
- Opens one accordion answer at a time.
- Supports light and dark color schemes, including the operating system preference.
- Uses semantic buttons and ARIA attributes for accordion state and answer regions.
- Keeps the Anthropic API key on the server rather than exposing it in browser code.

## Requirements

- Node.js 18 or newer (the server uses the built-in `fetch` API).
- An Anthropic API key with access to the model configured for the project.
- An internet connection for API requests. The page also loads its Bricolage Grotesque font from Google Fonts; system fonts are used as fallbacks.

There is no package manifest or external npm dependency in the provided ZIP. The server uses Node.js built-in modules.

## Run locally

1. Extract the project files into a folder.
2. Set the API key in your terminal:

   ```sh
   export ANTHROPIC_API_KEY="your-anthropic-api-key"
   ```

3. Optionally set a port or model. The defaults in `server.js` are port `3000` and model `claude-sonnet-5-5`:

   ```sh
   export PORT=3000
   export MODEL="your-available-anthropic-model"
   ```

4. Start the server from the folder containing `server.js` and `index.html`:

   ```sh
   node server.js
   ```

5. Open [http://localhost:3000](http://localhost:3000) (or the port you selected).

Keep the API key in the server environment. Do not put it in `index.html` or commit it to source control.

## Use the app

1. Type a topic, or choose one of the suggested topics.
2. Select **Make FAQ**.
3. Expand a question to read its answer. Selecting another question closes the currently open answer.

The app limits topics to 120 characters. Answers come from an AI model and may need independent verification for important decisions.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup, styling, example topics, FAQ request, and accordion behavior. |
| `server.js` | Local HTTP server and Anthropic API integration. |

## API behavior

The browser sends a `POST` request to `/api/faq` with a JSON body containing `topic`. The server prompts the configured model for exactly six question-and-answer objects and returns them in an `items` array. The API key is read from `ANTHROPIC_API_KEY` on the server.

The server returns useful error codes for missing or invalid API credentials, rate limits, and malformed model output. Requests to routes other than `/` and `/api/faq` return a 404 response.
