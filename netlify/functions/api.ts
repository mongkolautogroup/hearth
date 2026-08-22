import { withLambda, type LambdaHandler } from "@netlify/aws-lambda-compat";
import type { Config } from "@netlify/functions";
import serverless from "serverless-http";
import { createHearthApiApp } from "../../server/_core/app";

const expressHandler = serverless(createHearthApiApp());

export default withLambda(expressHandler as unknown as LambdaHandler);

export const config: Config = {
  path: "/api/*",
};
