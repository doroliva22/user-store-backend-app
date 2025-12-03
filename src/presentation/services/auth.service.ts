import { UserModel } from '../../data';
import { RegisterUserDto } from '../../domain/dtos/auth/register-user.dto';
import { LoginUserDto } from '../../domain/dtos/auth/login-user.dto';
import { CustomError } from '../../domain/errors/custom.error';
import { UserEntity } from '../../domain/entities/user.entity';
import { bcryptAdapter, envs, JwtAdapter } from '../../config';
import { EmailService } from './email.services';


export class AuthService {

    constructor(
        private readonly EmailService: EmailService,
    ) { }





    // ===========================
    // REGISTER USER
    // ===========================
    public async registerUser(RegisterUserDto: RegisterUserDto) {

        const existUser = await UserModel.findOne({ email: RegisterUserDto.email });
        if (existUser) throw CustomError.badRequest('Email already exist')

        try {

            const user = new UserModel(RegisterUserDto);

            // encript contraseña
            user.password = bcryptAdapter.hash(RegisterUserDto.password)
            await user.save();

            // JWT para mantener autenticación del usuario

            // email de confirmación
            await this.sendEmailValidationLink(user.email);



            const { password, ...rest } = UserEntity.fromObject(user);

            const token = await JwtAdapter.generateToken({ id: user.id })
            if (!token) throw CustomError.internalServer('Error en la creación del JWT')



            return { user: rest, token: token };
        }
        catch (error) { throw CustomError.internalServer(`${error}`) }
    }



    // ===========================
    // LOGIN USER
    // ===========================
    public async loginUser(loginUserDto: LoginUserDto) {

        // Buscar usuario por email
        const user = await UserModel.findOne({ email: loginUserDto.email });
        if (!user) throw CustomError.badRequest('Usuario no existe');

        // Comparar contraseña
        const isMatch = bcryptAdapter.compare(loginUserDto.password, user.password);
        if (!isMatch) throw CustomError.badRequest('Contraseña incorrecta');

        const { password, ...rest } = UserEntity.fromObject(user);


        const token = await JwtAdapter.generateToken({ id: user.id })
        if (!token) throw CustomError.internalServer('Error en la creación del JWT')


        return {
            user: rest,
            token: token
        };
    }


    private sendEmailValidationLink = async (email: string) => {
        const token = await JwtAdapter.generateToken({ email });
        if (!token) throw CustomError.internalServer('error getting token')

        const link = `${envs.WEBSERVICE_URL}/auth/validate-email/${token} `;
        const html = `
        <h1>Validate your email</h1>
        <p>Clicl on the following link to validate your email</p>
        <a href="${link}">Validate your email: ${email}</a>
        `;

        const options = {
            to: email,
            subject: 'Validate your email',
            htmlBody: html,
        }
        const isSet = await this.EmailService.sendEmail(options)
        if (!isSet) throw CustomError.internalServer('error sending email');
        return true;
    }

    public validateEmail = async (token: string) => {

        const payload = await JwtAdapter.validateToken(token);
        if (!payload) throw CustomError.unauthorized('invalid token')

        const { email } = payload as { email: string };
        if (!email) throw CustomError.internalServer('email not in token')

        const user = await UserModel.findOne({ email })
        if (!user) throw CustomError.internalServer('email not exist')

        user.emailValidated = true;
        await user.save();

        return true;
    }

}




