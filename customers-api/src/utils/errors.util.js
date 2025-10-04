import { HttpStatus } from './http-status.util.js';

export class BadRequestException extends Error {
  constructor(message) {
    super(message);
    this.name = 'BadRequestException';
    this.status = HttpStatus.BAD_REQUEST;
  }
}

export class ConflictException extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConflictException';
    this.status = HttpStatus.CONFLICT;
  }
}

export class NotFoundException extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundException';
    this.status = HttpStatus.NOT_FOUND;
  }
}
