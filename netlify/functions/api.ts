import { Handler } from "@netlify/functions";
import serverless from "serverless-http";
import { createHearthApiApp } from "../../server/_core/app";

const app = createHearthApiApp();

export const handler: Handler = serverless(app) as Handler;
