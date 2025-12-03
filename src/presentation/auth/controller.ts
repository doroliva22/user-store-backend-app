import { Request, Response } from 'express';
import { RegisterUserDto } from '../../domain/dtos/auth/register-user.dto';
import { AuthService } from '../services/auth.service';
import { CustomError } from '../../domain';
import { LoginUserDto } from '../../domain/dtos/auth/login-user.dto';


export class Authcontroller {

    //DI
    constructor(
        public readonly AuthService: AuthService,
    ) { }

    private handleError = (error: unknown, res: Response) => {
        if (error instanceof CustomError) { return res.status(error.statusCode).json({ error: error.message }) }

        console.log(`${error}`)
        return res.status(500).json({ error: 'Internal server error' })
    }



    registerUser = (req: Request, res: Response) => {
        const [error, registerDto] = RegisterUserDto.create(req.body);
        if (error) return res.status(400).json(error)

        this.AuthService.registerUser(registerDto!)
            .then((user) => res.json(user))
            .catch(error => this.handleError(error, res))

    }

    loginUser = (req: Request, res: Response) => {
        const [error, loginDto] = LoginUserDto.create(req.body);
        if (error) return res.status(400).json(error);

        this.AuthService.loginUser(loginDto!)
            .then((user) => res.json(user))
            .catch(error => this.handleError(error, res));
    }

    validateEmail = (req: Request, res: Response) => {
        const { token } = req.params;
        console.log(token);

        this.AuthService.validateEmail(token)
            .then(() => res.json('Email validated properly'))
            .catch(error => this.handleError(error, res));
    }
}