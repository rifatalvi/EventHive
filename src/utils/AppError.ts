export interface IErrorDetail {
  field: string;
  message: string;
}

class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: IErrorDetail[];

  constructor(statusCode: number, message: string, errors?: IErrorDetail[]) {
    super(message);
    this.statusCode = statusCode;
    if (errors !== undefined) {
      this.errors = errors;
    }
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export default AppError;
