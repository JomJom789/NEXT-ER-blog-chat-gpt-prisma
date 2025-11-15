import { NextResponse } from "next/server";
import { AxiosResponse } from "axios";

//* -------------------------------------------------------------------------- */
//*                                   Open AI                                  */
//* -------------------------------------------------------------------------- */
import { 
  Configuration, 
  CreateChatCompletionResponse, 
  OpenAIApi 
} from "openai";

//* -------------------------------------------------------------------------- */
//*                                Configuration                               */
//* -------------------------------------------------------------------------- */
const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});
const openai = new OpenAIApi(configuration);

//* -------------------------------------------------------------------------- */
//*                                    POST                                    */
//* -------------------------------------------------------------------------- */
export async function POST(request: Request, response: any) {
  try {
    const { title, role } = await request.json();

    const aiResponse: AxiosResponse<CreateChatCompletionResponse, any> =
      await openai.createChatCompletion({
        model: "gpt-3.5-turbo",
        messages: [
          /* -------------------------------------------------------------------------- */
          /*                                   Content                                  */
          /* -------------------------------------------------------------------------- */
          {
            role: "user",
            // content: `Create small blog post with html tags based on this title: ${title}`,
            content: `Create 3 line blog post with html tags based on this title: ${title}`,
          },

          /* -------------------------------------------------------------------------- */
          /*                          Role Characteristic of AI                         */
          /* -------------------------------------------------------------------------- */
          {
            role: "system",
            content: `${
              role || "I am a helpful assistant"
            }. Write with html tags.`,
          },
        ],
      });

    /* -------------------------------------------------------------------------- */
    /*           Update the data to all who see the content (Socket IO)           */
    /* -------------------------------------------------------------------------- */
    // response.revalidate("/api/posts") // Vercel have time limit so comment this out

    /* -------------------------------------------------------------------------- */
    /*                                  Response                                  */
    /* -------------------------------------------------------------------------- */
    return NextResponse.json(
      {
        content: aiResponse.data.choices[0].message?.content,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("request error", error);
    NextResponse.json({ error: "error updating post" }, { status: 500 });
  }
}
