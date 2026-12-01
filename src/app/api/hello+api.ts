// GET /api/hello
export function GET() {
  return Response.json({
    message: 'Hello world',
    public: process.env.EXPO_PUBLIC_MY_TEST_KEY,
    sensitive: process.env.MY_TEST_KEY
  });
}
