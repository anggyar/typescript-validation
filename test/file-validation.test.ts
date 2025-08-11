import z, { ZodError, type RefinementCtx } from "zod";

describe("Zod ", () => {
    it("should support validation", async () => {
        const schema = z.string().min(3).max(100);

        const request = "Anggyar";
        const result = schema.parse(request);

        expect(result).toBe("Anggyar");

        console.info(result);
    });

    it("should support primitive data types", async () => {
        const usernameSchema = z.string().email().min(3).max(100);
        const isAdminSchema = z.boolean();
        const priceSchema = z.number().min(1000).max(1000000);
        const passwordSchema = z.string().min(8).max(100);

        const username = usernameSchema.parse("Anggyar@mail.com");
        console.info(username);

        const isAdmin = isAdminSchema.parse(true);
        console.info(isAdmin);

        const price = priceSchema.parse(5000);
        console.info(price);

        const password = passwordSchema.parse("StrongPassword123");
        console.info(password);
    });

    it("should support type conversion", async () => {
        const usernameSchema = z.coerce.string().min(3).max(100);
        const isAdminSchema = z.coerce.boolean();
        const priceSchema = z.number().min(1000).max(1000000);
        const passwordSchema = z.string().min(8).max(100);

        const username = usernameSchema.parse(1234);
        console.info(username);

        const isAdmin = isAdminSchema.parse("true");
        console.info(isAdmin);

        const price = priceSchema.parse(5000);
        console.info(price);

        const password = passwordSchema.parse("StrongPassword123");
        console.info(password);
    });

    it("should support date validation", async () => {
        const birthDateSchema = z.coerce
            .date()
            .min(new Date(1980, 0, 1))
            .max(new Date(2020, 0, 1));

        const birthDate = birthDateSchema.parse("1998-06-01");
        console.info(birthDate);

        const birthDate2 = birthDateSchema.parse(new Date("1998-06-01"));
        console.info(birthDate2);
    });

    it("should return zod error if invalid", async () => {
        const schema = z.string().email().min(3).max(100);

        try {
            schema.parse("an");
        } catch (err) {
            if (err instanceof ZodError) {
                err.issues.forEach((error) => {
                    console.info(error.message);
                });
            }
        }
    });

    it("should return zod error if invalid without exception", async () => {
        const schema = z.string().email().min(3).max(100);
        const result = schema.safeParse("an@gmail.com");

        if (result.success) {
            console.info(result.data);
        } else {
            console.error(result.error);
        }
    });

    it("should can validate object", async () => {
        const loginSchema = z.object({
            username: z.string().email(),
            password: z.string().min(3).max(20),
        });

        const request = {
            username: "anggy@test.com",
            password: "12345678",
            ignore: "ignore",
            name: "Anggyar Muhamad Yahya",
        };

        const result = loginSchema.parse(request);
        console.info(result);
    });

    it("should support nested", async () => {
        const createUserSchema = z.object({
            id: z.string().max(100),
            name: z.string().max(100),
            address: z.object({
                street: z.string().max(100),
                city: z.string().max(100),
                zip: z.string().max(100),
                country: z.string().max(100),
            }),
        });

        const request = {
            id: "1",
            name: "Anggyar",
            address: {
                street: "Jalan belum jadi",
                city: "Kota belum jadi",
                zip: "000000",
                country: "Indonesia",
            },
        };

        const result = createUserSchema.parse(request);
        console.info(result);
    });

    it("should support array validation", async () => {
        const schema = z.array(z.string().email()).min(1).max(10);

        const request: Array<string> = ["Anggyar@mail.com", "Budi@mail.com"];
        const result: Array<string> = schema.parse(request);

        console.info(result);
    });

    it("should support set validation", async () => {
        const schema = z.set(z.string().email()).min(1).max(10);

        const request: Set<string> = new Set([
            "Anggyar@mail.com",
            "Budi@mail.com",
            "Budi@mail.com", // -> only 1 data is stored if duplicate data found
        ]);
        const result: Set<string> = schema.parse(request);

        console.info(result);
    });

    it("should support map validation", async () => {
        const schema = z.map(z.string(), z.string().email());

        const request: Map<string, string> = new Map([
            ["anggy", "anggy@mail.com"],
            ["budi", "budi@mail.com"],
        ]);

        const result: Map<string, string> = schema.parse(request);
        console.info(result);
    });

    it("should can validate object with message", async () => {
        const loginSchema = z.object({
            username: z.string().email("Harap masukkan email yang benar"),
            password: z
                .string()
                .min(6, "Password minimal 6 karakter")
                .max(20, "Password maksimal 20 karakter"),
        });

        const request = {
            username: "anggy", //-> throw error
            password: "12", //-> error juga
        };

        try {
            const result = loginSchema.parse(request);
            console.info(result);
        } catch (err) {
            console.error(err);
        }
    });

    it("should can support optional validation", async () => {
        const registerSchema = z.object({
            username: z.string().email(),
            password: z.string().min(6).max(20),
            firstName: z.string().min(3).max(100),
            lastName: z.string().min(3).max(20).optional(),
        });

        const request = {
            username: "anggyar@mail.com",
            password: "rahasia",
            firstName: "Anggyar",
        };

        const result = registerSchema.parse(request);
        console.info(result);
    });

    it("should can support transform", async () => {
        const schema = z.string().transform((data) => {
            return data.toUpperCase();
        });

        const result = schema.parse("anggy");
        console.log(result);
    });

    function mustUpperCase(data: string, ctx: RefinementCtx) {
        if (data != data.toUpperCase()) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Username harus dalam bentuk UpperCase",
            });
            return z.NEVER;
        } else {
            return data;
        }
    }

    it("should can use custom validation", async () => {
        const loginSchema = z.object({
            username: z.string().email().transform(mustUpperCase),
            password: z.string().min(6).max(20),
        });

        const request = {
            username: "anggy@example.com",
            password: "rahasia",
        };

        try {
            const result = loginSchema.parse(request);
            console.info(result);
        } catch (err) {
            console.error(err);
        }
    });
});
