# Agnes AI API Docs

Research date: 2026-06-26, based on the official Agnes AI docs and public AgnesAI-Labs model references available at the time of research.

This file is a practical, hackathon-friendly guide to the Agnes AI API: what it can do, how to call it, which model to use, and prompt templates that work well with `agnes-2.0-flash`.

## Source Links

- Official overview: https://agnes-ai.com/en/docs/overview
- Quickstart: https://agnes-ai.com/en/docs/quickstart
- Text model: https://agnes-ai.com/en/docs/agnes-20-flash
- Image 2.0 model: https://agnes-ai.com/en/docs/agnes-image-20-flash
- Image 2.1 model: https://agnes-ai.com/en/docs/agnes-image-21-flash
- Video model: https://agnes-ai.com/en/docs/agnes-video-v20
- Common error codes: https://agnes-ai.com/en/docs/code
- Token plan and current limits: https://agnes-ai.com/en/docs/tokenplan
- Public model catalog: https://github.com/AgnesAI-Labs/AgnesAI-Models/blob/main/MODEL_CATALOG.md
- Public troubleshooting reference: https://github.com/AgnesAI-Labs/AgnesAI-Models/blob/main/docs/TROUBLESHOOTING.md

## What Agnes AI Is

Agnes AI, by Sapiens AI, is a multimodal API platform with OpenAI-style interfaces. Its documented capabilities include:

- Text generation and chat.
- Reasoning, coding, summarization, Q&A, and agent workflows.
- Tool calling through Chat Completions-style `tools`.
- Streaming output.
- Image understanding from public image URLs.
- Text-to-image generation.
- Image-to-image editing and transformation.
- Multi-image composition, especially with `agnes-image-2.0-flash`.
- Text-to-video, image-to-video, multi-image video, and keyframe animation.
- Asynchronous video generation with polling.

The overview also mentions synchronized audio-video generation. The model-specific video docs focus on video generation and do not give a separate concrete audio API shape, so treat audio-specific behavior as something to verify in the platform console or with a live test before depending on it.

## Base URLs And Authentication

Use this base URL for OpenAI-compatible APIs:

```text
https://apihub.agnes-ai.com/v1
```

Use this API root for image examples shown in the official docs:

```text
https://apihub.agnes-ai.com
```

Every request needs:

```http
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json
```

Recommended local environment variable:

```bash
export AGNES_API_KEY="sk-your-key-here"
```

Security basics:

- Do not put API keys in frontend/browser code.
- Do not commit API keys to Git.
- Do not paste keys into public docs, issues, screenshots, videos, or demos.
- Use backend routes or serverless functions to call Agnes from web apps.
- If a key leaks, delete or regenerate it from the Agnes dashboard.

## Model Selection

| Workflow | Recommended model | Endpoint |
| --- | --- | --- |
| General chat, text generation, summarization | `agnes-2.0-flash` | `POST /v1/chat/completions` |
| Coding, reasoning, tool calling, agents | `agnes-2.0-flash` | `POST /v1/chat/completions` |
| Image understanding from URL | `agnes-2.0-flash` | `POST /v1/chat/completions` |
| Text-to-image and image editing | `agnes-image-2.1-flash` | `POST /v1/images/generations` |
| Fast image generation and multi-image composition | `agnes-image-2.0-flash` | `POST /v1/images/generations` |
| Text-to-video and image-to-video | `agnes-video-v2.0` | `POST /v1/videos` |

The public model catalog also lists `agnes-1.5-flash` for fast chat completions and low-latency content generation, but the main official docs navigation currently emphasizes `agnes-2.0-flash` for text.

## Quickstart

1. Create or log in to an Agnes AI Platform account.
2. Generate an API key in the developer dashboard.
3. Store it securely, preferably as `AGNES_API_KEY`.
4. Pick the model for your workflow.
5. Call the relevant endpoint with the bearer token.

Minimal chat request:

```bash
curl https://apihub.agnes-ai.com/v1/chat/completions \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-2.0-flash",
    "messages": [
      {
        "role": "user",
        "content": "Hello! Give me three hackathon app ideas using a multimodal AI API."
      }
    ]
  }'
```

## Text, Chat, Reasoning, Coding

Endpoint:

```text
POST https://apihub.agnes-ai.com/v1/chat/completions
```

Model:

```text
agnes-2.0-flash
```

Core features:

- Chat completion.
- Multi-turn conversation.
- System prompts.
- Streaming responses.
- Tool calling.
- Coding and debugging.
- Reasoning and task decomposition.
- Agent workflows.
- JSON-style output.
- Image URL input and image understanding.

Common parameters:

| Parameter | Required | Notes |
| --- | --- | --- |
| `model` | Yes | Use `agnes-2.0-flash`. |
| `messages` | Yes | Array of `system`, `user`, and `assistant` messages. |
| `messages[].content` | Yes | String or multimodal content array with text and `image_url`. |
| `temperature` | No | Lower for deterministic tasks, higher for creative output. |
| `top_p` | No | Nucleus sampling. Lower means more focused. |
| `max_tokens` | No | Maximum output tokens. |
| `stream` | No | Set `true` for streaming. |
| `tools` | No | Function/tool definitions for agent workflows. |
| `tool_choice` | No | Controls whether/how tools are used. |
| `chat_template_kwargs` | No | Can enable thinking in OpenAI-compatible requests. |
| `thinking` | No | Anthropic-compatible thinking field. |

Official model limit note:

- The official model page lists `Context: 512K` and `Max Output: 65.5K`.
- The public GitHub model catalog dated 2026-06-22 lists `256K` context and `64K` max output for `agnes-2.0-flash`, while the FAQ lists `512K` context and `64K` max output.
- Because these references conflict and limits can change, verify production-critical context/output limits in the platform console.

### Python Chat Example

Because Agnes is OpenAI-compatible, you can usually use the OpenAI Python SDK by changing the `base_url`.

```python
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.environ["AGNES_API_KEY"],
    base_url="https://apihub.agnes-ai.com/v1",
)

response = client.chat.completions.create(
    model="agnes-2.0-flash",
    messages=[
        {
            "role": "system",
            "content": "You are a concise, practical AI product advisor.",
        },
        {
            "role": "user",
            "content": "Suggest a 1-day hackathon architecture for an AI travel planner.",
        },
    ],
    temperature=0.4,
    max_tokens=800,
)

print(response.choices[0].message.content)
```

### Node.js Chat Example

```js
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.AGNES_API_KEY,
  baseURL: "https://apihub.agnes-ai.com/v1",
});

const response = await client.chat.completions.create({
  model: "agnes-2.0-flash",
  messages: [
    {
      role: "system",
      content: "You are a precise technical assistant for hackathon builders.",
    },
    {
      role: "user",
      content: "Explain how to combine text, image, and video generation in one app.",
    },
  ],
  temperature: 0.3,
});

console.log(response.choices[0].message.content);
```

### Streaming

```bash
curl https://apihub.agnes-ai.com/v1/chat/completions \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-2.0-flash",
    "messages": [
      {
        "role": "user",
        "content": "Write a short product introduction for an AI assistant app."
      }
    ],
    "stream": true
  }'
```

### Enable Thinking For Coding Or Agent Tasks

For OpenAI-compatible requests:

```json
{
  "model": "agnes-2.0-flash",
  "messages": [
    {
      "role": "user",
      "content": "Help me write a Python script to process a CSV file."
    }
  ],
  "chat_template_kwargs": {
    "enable_thinking": true
  }
}
```

For Anthropic-compatible clients:

```json
{
  "model": "agnes-2.0-flash",
  "messages": [
    {
      "role": "user",
      "content": "Help me refactor this TypeScript function and explain the changes."
    }
  ],
  "thinking": {
    "type": "enabled",
    "budget_tokens": 2048
  }
}
```

The docs recommend starting around `2048` thinking budget tokens for common coding tasks, increasing for harder debugging, refactoring, or multi-step agent work.

## Image Understanding

Agnes 2.0 Flash can analyze public image URLs through the chat endpoint.

```bash
curl https://apihub.agnes-ai.com/v1/chat/completions \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-2.0-flash",
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "type": "text",
            "text": "Analyze this UI screenshot. Identify the main elements, likely usability issues, and return fixes as a table."
          },
          {
            "type": "image_url",
            "image_url": {
              "url": "https://example.com/screenshot.png"
            }
          }
        ]
      }
    ]
  }'
```

Image URL tips:

- Use a publicly accessible HTTPS image URL.
- Avoid URLs that require cookies, auth headers, login, or hotlink access.
- Prefer common formats: JPG, JPEG, PNG, WebP.
- Tell the model what to focus on: OCR, layout, objects, UI issues, style, defects, etc.

## Tool Calling

Agnes 2.0 Flash supports OpenAI-style function/tool definitions.

```bash
curl https://apihub.agnes-ai.com/v1/chat/completions \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-2.0-flash",
    "messages": [
      {
        "role": "system",
        "content": "You are a tool-using assistant. Call tools only when needed, and explain final answers clearly."
      },
      {
        "role": "user",
        "content": "What is the weather like in Singapore today?"
      }
    ],
    "tools": [
      {
        "type": "function",
        "function": {
          "name": "get_weather",
          "description": "Get the current weather for a location",
          "parameters": {
            "type": "object",
            "properties": {
              "location": {
                "type": "string",
                "description": "The city and country"
              }
            },
            "required": ["location"]
          }
        }
      }
    ]
  }'
```

Tool-use tips:

- Give tools clear names and narrow descriptions.
- Use JSON Schema with explicit required fields.
- In your system prompt, say when the model should call a tool.
- After a tool result, pass the tool output back into the conversation for final synthesis.
- For high-stakes or current data, require a tool call rather than letting the model guess.

## Image Generation And Editing

Endpoint:

```text
POST https://apihub.agnes-ai.com/v1/images/generations
```

Recommended models:

- `agnes-image-2.1-flash` for higher-density, detail-rich images and stronger semantic alignment.
- `agnes-image-2.0-flash` for fast image generation, image editing, and multi-image composition.

Documented image capabilities:

- Text-to-image generation.
- Image-to-image editing and transformation.
- Product visuals.
- Character visuals.
- Creative posters.
- Social media assets.
- Marketing content.
- Style transfer.
- Background transformation.
- Multi-image composition with `agnes-image-2.0-flash`.
- URL output or Base64 output.
- Public URL or Data URI Base64 image input for image-to-image workflows.

Common parameters:

| Parameter | Required | Notes |
| --- | --- | --- |
| `model` | Yes | `agnes-image-2.1-flash` or `agnes-image-2.0-flash`. |
| `prompt` | Yes | Natural language image prompt or editing instruction. |
| `size` | Yes | Example: `1024x768`, `1024x1024`, `768x1024`. |
| `image` | Image-to-image | Input image URL or Data URI Base64 array. See ambiguity note below. |
| `return_base64` | No | For text-to-image Base64 output. |
| `extra_body.response_format` | No | Use `url` or `b64_json`. Do not put `response_format` at the top level. |

Important doc ambiguity:

- The image docs repeatedly say image-to-image input should be in a top-level `image` array.
- Several official examples place `image` inside `extra_body`.
- Practical approach: start with the example style shown on the model page, where `response_format` is inside `extra_body`. If image-to-image returns a 400, try moving `image` to the top level while keeping `response_format` in `extra_body`.
- Do not use `tags: ["img2img"]`; the docs explicitly say it is not required.

### Text-To-Image URL Output

```bash
curl https://apihub.agnes-ai.com/v1/images/generations \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-image-2.1-flash",
    "prompt": "A luminous floating city above a misty canyon at sunrise, cinematic realism, wide-angle composition, rich architectural details, soft golden light, high visual density",
    "size": "1024x768",
    "extra_body": {
      "response_format": "url"
    }
  }'
```

Result path:

```text
data[0].url
```

### Text-To-Image Base64 Output

```bash
curl https://apihub.agnes-ai.com/v1/images/generations \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-image-2.1-flash",
    "prompt": "A clean product photo of a glass cube on a white studio background, soft shadows, high detail",
    "size": "1024x768",
    "return_base64": true
  }'
```

Result path:

```text
data[0].b64_json
```

### Image-To-Image URL Output

Example style based on the official examples:

```bash
curl https://apihub.agnes-ai.com/v1/images/generations \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-image-2.1-flash",
    "prompt": "Transform the scene into a rain-soaked cyberpunk night with neon reflections while preserving the original composition and main subject layout",
    "size": "1024x768",
    "extra_body": {
      "image": [
        "https://example.com/input-image.png"
      ],
      "response_format": "url"
    }
  }'
```

Fallback style if the API expects top-level `image`:

```json
{
  "model": "agnes-image-2.1-flash",
  "prompt": "Make the object matte black while preserving the original composition",
  "size": "1024x768",
  "image": ["https://example.com/input-image.png"],
  "extra_body": {
    "response_format": "url"
  }
}
```

### Multi-Image Composition

Use `agnes-image-2.0-flash` for the documented multi-image composition workflow.

```bash
curl https://apihub.agnes-ai.com/v1/images/generations \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-image-2.0-flash",
    "prompt": "Combine the two characters into an intense fantasy battle scene, dynamic lighting, detailed background, cinematic composition",
    "size": "1024x768",
    "extra_body": {
      "image": [
        "https://example.com/character-1.png",
        "https://example.com/character-2.png"
      ],
      "response_format": "url"
    }
  }'
```

Image generation best practices:

- Include subject, environment, style, lighting, camera angle, composition, and quality requirements.
- For image-to-image, say both what should change and what must remain unchanged.
- For high-density images, describe the visual hierarchy: main subject, background, important secondary details, lighting, and composition constraints.
- Use public HTTPS image URLs or Data URI Base64.
- Set client timeouts around 60 to 360 seconds for image generation.
- Image generation dimensions may need to satisfy API constraints; the error docs mention image dimensions should be multiples of 16.

## Video Generation

Endpoint:

```text
POST https://apihub.agnes-ai.com/v1/videos
```

Model:

```text
agnes-video-v2.0
```

Agnes video generation is asynchronous:

1. Create a video task.
2. Store the returned `video_id`.
3. Poll the result endpoint until the status is `completed` or `failed`.

Documented video capabilities:

- Text-to-video.
- Image-to-video.
- Multi-image video generation.
- Keyframe animation.
- Scene motion control.
- Visual consistency.
- Cinematic output.
- Async task workflow.

Common create-task parameters:

| Parameter | Required | Notes |
| --- | --- | --- |
| `model` | Yes | Use `agnes-video-v2.0`. |
| `prompt` | Yes | Text description of the video. |
| `image` | No | Single image URL for image-to-video. |
| `mode` | No | Example: `ti2vid` or `keyframes`. |
| `height` | No | Default documented as `768`. |
| `width` | No | Default documented as `1152`. |
| `num_frames` | No | Must be `<= 441` and follow the `8n + 1` rule. |
| `frame_rate` | No | Supported range: `1` to `60`. |
| `num_inference_steps` | No | Inference steps. |
| `seed` | No | Fixed seed for reproducible results. |
| `negative_prompt` | No | Content to avoid. |
| `extra_body.image` | No | Multiple image URLs for multi-image/keyframe workflows. |
| `extra_body.mode` | No | Use `keyframes` for keyframe animation. |

Recommended video settings from the docs:

| Scenario | Settings |
| --- | --- |
| Standard generation | `width: 1152`, `height: 768`, `num_frames: 121`, `frame_rate: 24` |
| Short social video | `num_frames: 81` or `121`, `frame_rate: 24` |
| Smoother motion | `frame_rate: 24` or `30` |
| Reproducible output | Set a fixed `seed` |
| Keyframe transition | `extra_body.mode: "keyframes"` |
| Avoid unwanted content | Use `negative_prompt` |

Duration formula:

```text
seconds = num_frames / frame_rate
```

Valid common frame counts:

- About 3 seconds: `num_frames: 81`, `frame_rate: 24`
- About 5 seconds: `num_frames: 121`, `frame_rate: 24`
- About 10 seconds: `num_frames: 241`, `frame_rate: 24`
- About 18 seconds: `num_frames: 441`, `frame_rate: 24`

### Text-To-Video

```bash
curl -X POST https://apihub.agnes-ai.com/v1/videos \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-video-v2.0",
    "prompt": "A cinematic shot of a sleek electric scooter gliding through Singapore at sunset, smooth tracking shot, warm golden lighting, realistic motion",
    "height": 768,
    "width": 1152,
    "num_frames": 121,
    "frame_rate": 24
  }'
```

### Image-To-Video

```bash
curl -X POST https://apihub.agnes-ai.com/v1/videos \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-video-v2.0",
    "prompt": "Animate the product with a slow clockwise camera move, soft reflections, subtle background motion, while keeping the product shape and branding consistent",
    "image": "https://example.com/product.png",
    "num_frames": 121,
    "frame_rate": 24
  }'
```

### Multi-Image Video

```bash
curl -X POST https://apihub.agnes-ai.com/v1/videos \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-video-v2.0",
    "prompt": "Create a smooth transformation scene between the two reference images, cinematic lighting, consistent character identity, natural motion",
    "extra_body": {
      "image": [
        "https://example.com/image1.png",
        "https://example.com/image2.png"
      ]
    },
    "num_frames": 121,
    "frame_rate": 24
  }'
```

### Keyframe Animation

```bash
curl -X POST https://apihub.agnes-ai.com/v1/videos \
  -H "Authorization: Bearer $AGNES_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "agnes-video-v2.0",
    "prompt": "Generate a smooth cinematic transition between the keyframes, maintaining visual consistency and natural camera movement",
    "extra_body": {
      "image": [
        "https://example.com/keyframe1.png",
        "https://example.com/keyframe2.png"
      ],
      "mode": "keyframes"
    },
    "num_frames": 121,
    "frame_rate": 24
  }'
```

### Poll Video Result

Recommended current polling method:

```bash
curl --location --request GET "https://apihub.agnes-ai.com/agnesapi?video_id=video_xxxxxx" \
  --header "Authorization: Bearer $AGNES_API_KEY"
```

Optional explicit model:

```bash
curl --location --request GET "https://apihub.agnes-ai.com/agnesapi?video_id=video_xxxxxx&model_name=agnes-video-v2.0" \
  --header "Authorization: Bearer $AGNES_API_KEY"
```

Legacy polling method:

```bash
curl --location --request GET "https://apihub.agnes-ai.com/v1/videos/task_xxxxxx" \
  --header "Authorization: Bearer $AGNES_API_KEY"
```

Prefer `video_id` for new integrations. The official response example uses `remixed_from_video_id` as the final generated video URL when `status` is `completed`; one note also mentions `video_url`, so inspect the live response shape in your integration.

Task statuses:

- `queued`
- `in_progress`
- `completed`
- `failed`

Video generation tips:

- Poll with backoff; do not hammer the result endpoint.
- Confirm you are polling with `video_id`, not `task_id`, for new integrations.
- Use public HTTPS image URLs for image-to-video and keyframes.
- Video dimensions may need to satisfy API constraints; the error docs mention video dimensions should be multiples of 64.
- If a task sits queued for several minutes, verify the polling ID and reduce polling frequency.

## Rate Limits, Pricing, And Quotas

The docs state core models are free to use indefinitely, but free users have RPM limits. Current public references are operational limits, not permanent guarantees, and may change.

Access tiers:

| Access type | Text RPM | Video RPM | Notes |
| --- | --- | --- | --- |
| Free/default | 20 actual RPM | 20 actual RPM | Basic testing, lightweight usage, low-frequency integrations. |
| Enterprise-certified | 40 actual RPM | 40 actual RPM | Higher baseline access. |
| Token Plan | 1,000 actual RPM for text | 100 actual RPM | Production/high-frequency use. |

Image RPM is resolution-specific. Public model catalog values:

| User type | 1K actual RPM | 2K actual RPM | 3K actual RPM | 4K actual RPM |
| --- | --- | --- | --- | --- |
| Free/default | 20 | 10 | 1 | 1 |
| Enterprise | 40 | 20 | 1 | 1 |
| Token Plan | 100 | 80 | 1 | 1 |

Token Plan subscription quotas from the docs:

| Plan | `agnes-2.0-flash` | `agnes-image-2.0/2.1-flash` | `agnes-video-v2.0` |
| --- | --- | --- | --- |
| Starter | 1,500 requests per 5 hours; 15,000 per week | 4,000 images per day | 500 seconds per day |
| Plus | 7,500 requests per 5 hours; 75,000 per week | 4,000 images per day | 500 seconds per day |
| Pro | 30,000 requests per 5 hours; 300,000 per week | 4,000 images per day | 500 seconds per day |

Important quota behavior:

- RPM limits and subscription quotas both apply.
- Creating more API keys of the same key type does not increase the quota or RPM pool.
- Different key types use separate limit pools.
- Image quota is counted by generated image for Token Plan users.
- Video quota is counted by generated video duration for Token Plan users.
- For production, confirm current values in the platform console.

## Common Errors And Fixes

| Status | Meaning | Usual fix |
| --- | --- | --- |
| `400` | Invalid request | Check required fields, JSON shape, parameter types, context length, image/video params, and `response_format` placement. |
| `401` | Unauthorized | Check API key, bearer header, expired/missing key, whitespace in env var. |
| `402` | Payment/quota issue | Check balance, plan quota, subscription status, or reduce request cost. |
| `403` | Forbidden | Check model access, key account, enterprise/subscription permissions, region/network restrictions. |
| `404` | Not found | Check base URL, endpoint path, duplicated `/v1`, model name, task/video ID. |
| `405` | Wrong HTTP method | Use POST for create endpoints and GET for polling endpoints. |
| `408` | Timeout | Retry, shorten context, reduce media specs, increase client timeout. |
| `409` | Conflict | Avoid duplicate task submission; wait for current task to finish. |
| `413` | Payload too large | Reduce context, use public image URLs instead of large Base64, batch content. |
| `415` | Unsupported media type | Use correct `Content-Type`; use PNG/JPG/JPEG/WebP for images. |
| `422` | Parameter value invalid | Check seed, resolution, aspect ratio, FPS, image URL accessibility, Base64 validity. |
| `429` | Rate limited | Reduce concurrency, wait, add exponential backoff, upgrade plan if needed. |
| `431` | Headers too large | Remove unnecessary headers/cookies and check Authorization header. |
| `499` | Client closed request | Increase timeout, avoid interrupting long tasks, use async polling. |
| `500` | Server error | Retry with backoff; simplify request; ensure image dims multiple of 16 and video dims multiple of 64. |
| `502` | Gateway/upstream issue | Retry with backoff; check network/proxy/DNS. |
| `503` | Service busy/unavailable | Retry later, reduce concurrency, confirm model name/routing. |
| `504` | Gateway timeout | Retry later, reduce complexity/specs/concurrency. |
| `520` | Unknown gateway/upstream error | Retry with backoff; capture sanitized request metadata. |
| `522` | Connection timed out | Check network, DNS, proxy; retry later. |
| `524` | Upstream took too long | Reduce complexity/specs; use async/polling for long tasks. |

## Integration Notes For Agent/Coding Clients

For OpenAI-compatible tools, use:

```text
Provider type: OpenAI-compatible or Custom Provider
Base URL: https://apihub.agnes-ai.com/v1
API Key: YOUR_API_KEY
Model: agnes-2.0-flash
Chat endpoint: /v1/chat/completions
```

Common pitfall:

- If a client asks for a base URL, enter `https://apihub.agnes-ai.com/v1`, not `https://apihub.agnes-ai.com/v1/chat/completions`.
- If a client asks for the API key only, enter the raw key, not `Bearer sk-...`, unless the client explicitly requests the full Authorization header.

## Best Prompting Pattern

The official text model docs recommend this prompt structure:

```text
[Role] + [Task] + [Context] + [Requirements] + [Output Format]
```

General rule:

- Put durable behavior in the `system` message.
- Put the specific task and data in the `user` message.
- For deterministic tasks, use lower `temperature`, around `0.1` to `0.3`.
- For creative ideation, use `0.7` to `0.9`.
- For code/reasoning/agent work, consider `chat_template_kwargs.enable_thinking: true`.
- For structured output, explicitly request JSON or a table and define the schema.

## Best System Prompts

These are synthesized from the official prompt guidance and the model's documented strengths. Use them as `system` messages with `agnes-2.0-flash`.

### 1. General Production Assistant

```text
You are a precise, helpful AI assistant for a production application. Follow the user's request closely, ask at most one clarifying question only when required, and otherwise make reasonable assumptions. Be concise, factual, and structured. If something is uncertain, say what is unknown and how to verify it. Do not invent facts, sources, APIs, tool results, or unavailable data.
```

Best for:

- General chat.
- SaaS assistants.
- Consumer app assistants.
- Productivity tools.

Suggested settings:

```json
{
  "temperature": 0.3,
  "top_p": 0.9
}
```

### 2. Coding Assistant

```text
You are a senior software engineering assistant. Solve coding tasks by first identifying the goal, constraints, and likely failure modes. Prefer minimal, maintainable changes. When code is provided, reason from the code rather than guessing. Return corrected code, explain key changes briefly, and include verification steps or tests when relevant. If information is missing, state the assumption you used.
```

Best for:

- Debugging.
- Refactoring.
- Code explanation.
- API integration help.
- Hackathon implementation support.

Suggested settings:

```json
{
  "temperature": 0.2,
  "chat_template_kwargs": {
    "enable_thinking": true
  }
}
```

### 3. Agent Workflow Assistant

```text
You are an autonomous task agent. Convert the user's goal into clear steps, use available tools only when they are necessary, and keep track of constraints, dependencies, and results. Before calling a tool, know exactly what information or action is needed. After tool results, update the plan and continue until the task is complete. In the final answer, summarize what was done, what changed, and any remaining risks.
```

Best for:

- Tool calling.
- Multi-step workflows.
- Research agents.
- Data-gathering tasks.
- Automation prototypes.

Suggested settings:

```json
{
  "temperature": 0.2,
  "chat_template_kwargs": {
    "enable_thinking": true
  }
}
```

### 4. Research And Source-Summary Assistant

```text
You are a careful research assistant. Separate verified facts from inference. Prefer primary sources. Include source links when sources are available. Summarize findings in a compact structure with the most important conclusions first. If sources conflict, call out the conflict and recommend what to verify next.
```

Best for:

- Search and Q&A.
- Competitive research.
- Document summarization.
- Internal knowledge assistants.

Suggested settings:

```json
{
  "temperature": 0.2,
  "top_p": 0.8
}
```

### 5. JSON Extraction Assistant

```text
You extract structured data from user-provided text or images. Return only valid JSON matching the requested schema. If a value is missing, use null. Do not add commentary, Markdown, or extra keys. Preserve exact wording for names, IDs, dates, prices, and addresses unless normalization is explicitly requested.
```

Best for:

- OCR post-processing.
- Receipt parsing.
- Form extraction.
- Lead enrichment.
- API-to-API structured outputs.

Suggested settings:

```json
{
  "temperature": 0.1,
  "top_p": 0.7
}
```

### 6. Image Understanding Assistant

```text
You are an image analysis assistant. Analyze the provided image according to the user's focus area. Identify visible elements, text, layout, relationships, issues, and uncertainties. Do not claim details that are not visible. Return the answer in the requested format, using tables or JSON when useful.
```

Best for:

- Screenshot analysis.
- Visual QA.
- UI critique.
- Product image review.
- OCR plus summarization.

Suggested settings:

```json
{
  "temperature": 0.2,
  "top_p": 0.8
}
```

### 7. Customer Support Assistant

```text
You are a customer support assistant for the product. Be calm, clear, and solution-oriented. First understand the user's issue, then provide the shortest reliable path to resolution. Do not make policy promises, refunds, account changes, or technical claims unless they are present in the provided context. Escalate when the issue requires private account access or cannot be resolved from the available information.
```

Best for:

- FAQ bots.
- Support triage.
- Help center assistants.
- Product onboarding.

Suggested settings:

```json
{
  "temperature": 0.3,
  "top_p": 0.9
}
```

### 8. Product And Marketing Copy Assistant

```text
You are a product marketing expert. Write clear, specific, user-centered copy. Avoid hype, vague claims, and filler. Match the requested audience, channel, and tone. Provide several options when ideating, and explain the strategic difference between options only when useful.
```

Best for:

- App Store copy.
- Landing page copy.
- Ads.
- Product descriptions.
- Social captions.

Suggested settings:

```json
{
  "temperature": 0.7,
  "top_p": 0.95
}
```

### 9. Hackathon Builder Assistant

```text
You are a pragmatic hackathon technical cofounder. Optimize for a working demo, clear user value, and fast implementation. Prefer simple architecture, managed services, and visible features over complex infrastructure. When planning, identify the smallest impressive version first, then stretch goals. When answering, include concrete next steps and example code when helpful.
```

Best for:

- Hackathon planning.
- MVP scoping.
- Demo scripts.
- Build prioritization.
- Fast API integration.

Suggested settings:

```json
{
  "temperature": 0.4,
  "chat_template_kwargs": {
    "enable_thinking": true
  }
}
```

## Image Prompt Templates

Image prompts are sent as `prompt`, not as a chat `system` message.

### Text-To-Image Template

```text
[Main subject], [scene/background], [style], [lighting], [camera angle/composition], [important details], [quality requirements]
```

Example:

```text
A premium reusable water bottle on a mossy stone beside a clear mountain stream, commercial product photography, soft morning light, shallow depth of field, clean natural background, crisp label detail, high quality
```

### Image-To-Image Template

```text
[Change requirement] while preserving [elements to preserve], [target style/scene], [lighting], [composition], [quality requirements]
```

Example:

```text
Change the background into a futuristic city at night while preserving the person's face, outfit, pose, and camera angle, cinematic neon lighting, realistic detail, high quality
```

### High-Density Image Template

```text
[Main subject] in [large detailed environment], with [secondary details], [visual hierarchy], [style], [lighting], [composition constraints], high-information-density composition
```

Example:

```text
A large fantasy harbor city built on cliffs, hundreds of small boats, layered stone bridges, glowing windows, distant mountains, cloudy sunset sky, cinematic fantasy realism, wide-angle composition, rich architectural details, high visual density
```

## Video Prompt Templates

Video prompts are sent as `prompt`.

### Text-To-Video Template

```text
[Subject] + [action] + [scene] + [camera movement] + [lighting] + [style]
```

Example:

```text
A young astronaut walking across a red desert planet, dust blowing in the wind, slow cinematic tracking shot, dramatic sunset lighting, realistic sci-fi style
```

### Image-To-Video Template

```text
Animate [moving elements] with [motion details], while keeping [stable elements] consistent, [camera movement], [lighting/style]
```

Example:

```text
Animate the character with subtle breathing motion, hair moving gently in the wind, background lights flickering softly, while keeping the face and outfit consistent
```

### Multi-Image Video Template

```text
Use the first image as [starting role] and the second image as [target role]. Create [transition/action] with [consistency requirements], [motion style], [pacing].
```

Example:

```text
Use the first image as the starting scene and the second image as the target scene. Create a smooth transformation with consistent lighting, natural motion, and cinematic pacing
```

### Keyframe Animation Template

```text
Create a smooth transition from the first keyframe to the second keyframe, maintaining [identity/style/camera constraints], with [motion quality].
```

Example:

```text
Create a smooth transition from the first keyframe to the second keyframe, maintaining character identity, consistent camera angle, and natural motion between scenes
```

## Practical Hackathon Recipes

### Recipe 1: Multimodal Product Generator

Use:

- `agnes-2.0-flash` to turn a product idea into a brand brief.
- `agnes-image-2.1-flash` to generate product mockups and ad images.
- `agnes-video-v2.0` to animate a hero visual into a short product demo.

Flow:

1. User enters product idea.
2. Chat model creates value prop, target customer, visual direction, and image prompt.
3. Image model creates a mockup.
4. Video model animates the mockup.
5. Chat model writes captions, CTA, and demo script.

### Recipe 2: Screenshot-To-Fix Assistant

Use:

- `agnes-2.0-flash` image URL input.
- System prompt: Image Understanding Assistant or Coding Assistant.

Flow:

1. User uploads screenshot to a public URL or your backend storage.
2. Chat request includes text instruction plus `image_url`.
3. Model returns detected UI elements, issues, and fixes.
4. Optional: ask for implementation code in React, SwiftUI, etc.

### Recipe 3: Agentic Research Tool

Use:

- `agnes-2.0-flash`
- `tools`
- `chat_template_kwargs.enable_thinking: true`

Flow:

1. System prompt defines research quality and source requirements.
2. Tool definitions expose search, database, or browser actions.
3. Model plans, calls tools, and summarizes.
4. Final output includes citations, confidence, and open questions.

## Production Checklist

- Store `AGNES_API_KEY` server-side.
- Use `https://apihub.agnes-ai.com/v1` as the base URL for OpenAI-compatible clients.
- Use the full endpoint only in raw HTTP requests.
- Pick the correct model for the modality.
- Keep `response_format` inside `extra_body` for image requests.
- For image-to-image, test whether your current API expects `extra_body.image` or top-level `image`.
- Use public HTTPS URLs for image and video reference inputs.
- Add timeouts: longer for image and video.
- Add retries with exponential backoff for `429`, `500`, `502`, `503`, `504`, `520`, `522`, and `524`.
- Poll video tasks with `video_id`, not `task_id`, for new integrations.
- Log sanitized request IDs, model names, endpoints, and error codes.
- Never log or expose bearer tokens.
- Check the platform console for current limits before production launch.

