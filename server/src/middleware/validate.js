import {AppError} from "../utils/AppError.js";

export const validate = (schema) => (req, res, next) => {
    req.validated = {};
    for (const part of ['body', 'query', 'params']) {
        if (!schema[part]) continue;
        const resault = schema[part].safeParse(req[part]);
        if (!resault.success) {
            throw new AppError(400, "VALIDATION_ERROR", "invalid request", resault.error.flatten().fieldErrors);
        }
        req.validated[part] = resault.data;
    }
    next();
};